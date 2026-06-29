import os
import csv
import io
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse, JSONResponse, Response, HTMLResponse
from sqlalchemy.orm import Session
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from app.api import deps
from app.models.user import User
from app.models.dataset import Dataset
from app.models.profiling import QualityScore
from app.models.issue import Issue, Recommendation
from app.core.config import settings

router = APIRouter()

def get_score_description(metric: str, score: float) -> str:
    descriptions = {
        "Overall": "The aggregate quality score derived from all dimensions. A higher score implies a cleaner, more robust dataset ready for production ML models.",
        "Completeness": "Measures the presence of null, NaN, or missing values across all columns. High completeness ensures your models have maximum signal.",
        "Validity": "Assesses whether data values conform to expected types, patterns, and formats (e.g., valid emails, correct date formats).",
        "Consistency": "Evaluates logical coherence across the dataset and standard deviations. It identifies contradictory records.",
        "Accuracy": "Indicates the general precision of the numeric and categorical distributions.",
        "Uniqueness": "Checks for duplicated rows or IDs. High uniqueness indicates minimal redundant data."
    }
    desc = descriptions.get(metric, "")
    if score >= 90:
        return desc + " Status: EXCELLENT."
    elif score >= 70:
        return desc + " Status: ACCEPTABLE. Minor issues present."
    else:
        return desc + " Status: CRITICAL. Requires immediate remediation."

@router.get("/{dataset_id}/download/pdf")
def download_pdf_report(
    dataset_id: int,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user)
):
    dataset = db.query(Dataset).filter(Dataset.id == dataset_id, Dataset.owner_id == current_user.id).first()
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")
        
    score = db.query(QualityScore).filter(QualityScore.dataset_id == dataset_id).first()
    issues = db.query(Issue).filter(Issue.dataset_id == dataset_id).all()
    recommendations = db.query(Recommendation).filter(Recommendation.dataset_id == dataset_id).all()
    
    pdf_filename = f"report_{dataset_id}.pdf"
    pdf_path = os.path.join(settings.REPORT_DIR, pdf_filename)
    
    doc = SimpleDocTemplate(pdf_path, pagesize=letter, rightMargin=40, leftMargin=40, topMargin=40, bottomMargin=40)
    styles = getSampleStyleSheet()
    
    title_style = styles['Title']
    h1_style = styles['Heading1']
    h2_style = styles['Heading2']
    normal_style = styles['Normal']
    
    story = []
    
    # Title Page
    story.append(Paragraph(f"Enterprise Data Quality Report", title_style))
    story.append(Spacer(1, 20))
    story.append(Paragraph(f"<b>Dataset Name:</b> {dataset.name}", normal_style))
    story.append(Paragraph(f"<b>Filename:</b> {dataset.filename}", normal_style))
    story.append(Paragraph(f"<b>Total Rows:</b> {dataset.num_rows:,}", normal_style))
    story.append(Paragraph(f"<b>Total Columns:</b> {dataset.num_columns:,}", normal_style))
    story.append(Paragraph(f"<b>Report Generated:</b> {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}", normal_style))
    story.append(Spacer(1, 40))
    
    if score:
        story.append(Paragraph("1. Executive Summary & Quality Score", h1_style))
        story.append(Spacer(1, 10))
        story.append(Paragraph(f"The dataset achieved an overall quality score of <b>{score.overall_score:.1f}/100</b>.", normal_style))
        story.append(Spacer(1, 15))
        
        # Dimensions Breakdown
        story.append(Paragraph("Dimensional Breakdown:", h2_style))
        dimensions = [
            ("Overall", score.overall_score),
            ("Completeness", score.completeness_score),
            ("Validity", score.validity_score),
            ("Consistency", score.consistency_score),
            ("Accuracy", score.accuracy_score),
            ("Uniqueness", score.uniqueness_score)
        ]
        
        for name, val in dimensions:
            story.append(Paragraph(f"<b>{name}: {val:.1f}</b>", styles['Heading3']))
            story.append(Paragraph(get_score_description(name, val), normal_style))
            story.append(Spacer(1, 10))
            
        story.append(PageBreak())
        
    # Issues Table
    story.append(Paragraph("2. Identified Anomalies & Issues", h1_style))
    story.append(Spacer(1, 10))
    
    if issues:
        data = [["Severity", "Category", "Column", "Description"]]
        for issue in issues[:100]: # Limit to 100 for PDF length
            data.append([
                issue.severity, 
                issue.category, 
                issue.column_name or "N/A", 
                issue.description[:80] + "..." if len(issue.description) > 80 else issue.description
            ])
            
        table = Table(data, colWidths=[60, 80, 100, 290])
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor("#1e293b")),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor("#f8fafc")),
            ('GRID', (0, 0), (-1, -1), 1, colors.HexColor("#cbd5e1")),
            ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 1), (-1, -1), 9),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ]))
        story.append(table)
        if len(issues) > 100:
            story.append(Spacer(1, 10))
            story.append(Paragraph(f"* Showing 100 of {len(issues)} total issues.", normal_style))
    else:
        story.append(Paragraph("No critical issues detected.", normal_style))
        
    story.append(PageBreak())
    
    # Recommendations
    story.append(Paragraph("3. Actionable Recommendations", h1_style))
    story.append(Spacer(1, 10))
    
    if recommendations:
        for rec in recommendations:
            story.append(Paragraph(f"• <b>[{rec.severity.upper()}]</b> {rec.action}", normal_style))
            story.append(Spacer(1, 5))
    else:
        story.append(Paragraph("No specific recommendations at this time.", normal_style))
        
    doc.build(story)
    
    return FileResponse(pdf_path, filename=pdf_filename, media_type="application/pdf")

@router.get("/{dataset_id}/download/json")
def download_json_report(
    dataset_id: int,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user)
):
    dataset = db.query(Dataset).filter(Dataset.id == dataset_id, Dataset.owner_id == current_user.id).first()
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")
        
    score = db.query(QualityScore).filter(QualityScore.dataset_id == dataset_id).first()
    issues = db.query(Issue).filter(Issue.dataset_id == dataset_id).all()
    recommendations = db.query(Recommendation).filter(Recommendation.dataset_id == dataset_id).all()
    
    data = {
        "dataset_name": dataset.name,
        "filename": dataset.filename,
        "overall_score": score.overall_score if score else None,
        "issues": [{"severity": i.severity, "category": i.category, "description": i.description} for i in issues],
        "recommendations": [{"severity": r.severity, "action": r.action} for r in recommendations]
    }
    return JSONResponse(content=data, headers={"Content-Disposition": f"attachment; filename=report_{dataset_id}.json"})

@router.get("/{dataset_id}/download/csv")
def download_csv_report(
    dataset_id: int,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user)
):
    dataset = db.query(Dataset).filter(Dataset.id == dataset_id, Dataset.owner_id == current_user.id).first()
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")
        
    issues = db.query(Issue).filter(Issue.dataset_id == dataset_id).all()
    
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Severity", "Category", "Column", "Description"])
    for i in issues:
        writer.writerow([i.severity, i.category, i.column_name or "", i.description])
        
    return Response(content=output.getvalue(), media_type="text/csv", headers={"Content-Disposition": f"attachment; filename=report_{dataset_id}.csv"})

@router.get("/{dataset_id}/download/html")
def download_html_report(
    dataset_id: int,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user)
):
    dataset = db.query(Dataset).filter(Dataset.id == dataset_id, Dataset.owner_id == current_user.id).first()
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")
        
    score = db.query(QualityScore).filter(QualityScore.dataset_id == dataset_id).first()
    issues = db.query(Issue).filter(Issue.dataset_id == dataset_id).all()
    recommendations = db.query(Recommendation).filter(Recommendation.dataset_id == dataset_id).all()
    
    def get_color(val):
        if not val: return "#ef4444"
        if val >= 90: return "#10b981"
        if val >= 70: return "#f59e0b"
        return "#ef4444"

    issues_html = ""
    for i in issues[:100]:
        badge_col = "#ef4444" if i.severity.lower() == "critical" else "#f59e0b" if i.severity.lower() == "high" else "#3b82f6"
        issues_html += f"<tr><td><span class='badge' style='background:{badge_col}'>{i.severity}</span></td><td>{i.category}</td><td>{i.column_name or 'N/A'}</td><td>{i.description}</td></tr>"

    recs_html = ""
    for r in recommendations:
        recs_html += f"<li><strong>[{r.severity.upper()}]</strong> {r.action}</li>"

    html_content = f"""
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Quality Report: {dataset.name}</title>
        <style>
            body {{ font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #334155; margin: 0; padding: 40px; line-height: 1.6; }}
            .container {{ max-width: 1000px; margin: 0 auto; background: white; padding: 50px; border-radius: 12px; box-shadow: 0 10px 25px rgba(0,0,0,0.05); }}
            h1 {{ color: #0f172a; border-bottom: 2px solid #e2e8f0; padding-bottom: 15px; font-size: 2.2rem; }}
            h2 {{ color: #1e293b; margin-top: 40px; font-size: 1.5rem; }}
            .meta-box {{ background: #f1f5f9; padding: 20px; border-radius: 8px; margin-bottom: 30px; display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }}
            .meta-item strong {{ color: #475569; }}
            .score-box {{ text-align: center; padding: 30px; border-radius: 12px; background: #f8fafc; border: 1px solid #e2e8f0; }}
            .score-number {{ font-size: 4rem; font-weight: 900; color: {get_color(score.overall_score if score else 0)}; margin: 10px 0; }}
            .dimension-grid {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; margin-top: 20px; }}
            .dim-card {{ padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px; }}
            .dim-header {{ display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; font-weight: bold; font-size: 1.1rem; }}
            .dim-score {{ font-size: 1.5rem; font-weight: 900; }}
            .dim-desc {{ font-size: 0.9rem; color: #64748b; }}
            table {{ width: 100%; border-collapse: collapse; margin-top: 20px; }}
            th, td {{ padding: 12px 15px; text-align: left; border-bottom: 1px solid #e2e8f0; }}
            th {{ background-color: #f8fafc; color: #475569; font-weight: bold; }}
            tr:hover {{ background-color: #f1f5f9; }}
            .badge {{ padding: 4px 10px; border-radius: 20px; color: white; font-size: 0.8rem; font-weight: bold; text-transform: uppercase; }}
            ul.recs {{ padding-left: 20px; }}
            ul.recs li {{ margin-bottom: 10px; }}
        </style>
    </head>
    <body>
        <div class="container">
            <h1>Dataset Quality Assessment Report</h1>
            
            <div class="meta-box">
                <div class="meta-item"><strong>Project Name:</strong> {dataset.name}</div>
                <div class="meta-item"><strong>Filename:</strong> {dataset.filename}</div>
                <div class="meta-item"><strong>Total Rows:</strong> {dataset.num_rows:,}</div>
                <div class="meta-item"><strong>Total Columns:</strong> {dataset.num_columns:,}</div>
                <div class="meta-item"><strong>Status:</strong> {dataset.status}</div>
                <div class="meta-item"><strong>Generated On:</strong> {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}</div>
            </div>

            <h2>1. Executive Summary</h2>
            <div class="score-box">
                <div style="font-size: 1.2rem; font-weight: bold; color: #64748b; text-transform: uppercase;">Overall Quality Score</div>
                <div class="score-number">{f"{score.overall_score:.1f}" if score else 'N/A'}</div>
                <p>The aggregate quality score derived from all dimensions. Higher scores imply cleaner, more robust datasets ready for production pipelines.</p>
            </div>

            <h2>2. Dimensional Breakdown</h2>
            <div class="dimension-grid">
                <div class="dim-card">
                    <div class="dim-header"><span>Completeness</span> <span class="dim-score" style="color:{get_color(score.completeness_score if score else 0)}">{f"{score.completeness_score:.1f}" if score else 0}</span></div>
                    <div class="dim-desc">{get_score_description("Completeness", score.completeness_score if score else 0)}</div>
                </div>
                <div class="dim-card">
                    <div class="dim-header"><span>Validity</span> <span class="dim-score" style="color:{get_color(score.validity_score if score else 0)}">{f"{score.validity_score:.1f}" if score else 0}</span></div>
                    <div class="dim-desc">{get_score_description("Validity", score.validity_score if score else 0)}</div>
                </div>
                <div class="dim-card">
                    <div class="dim-header"><span>Consistency</span> <span class="dim-score" style="color:{get_color(score.consistency_score if score else 0)}">{f"{score.consistency_score:.1f}" if score else 0}</span></div>
                    <div class="dim-desc">{get_score_description("Consistency", score.consistency_score if score else 0)}</div>
                </div>
                <div class="dim-card">
                    <div class="dim-header"><span>Accuracy</span> <span class="dim-score" style="color:{get_color(score.accuracy_score if score else 0)}">{f"{score.accuracy_score:.1f}" if score else 0}</span></div>
                    <div class="dim-desc">{get_score_description("Accuracy", score.accuracy_score if score else 0)}</div>
                </div>
                <div class="dim-card">
                    <div class="dim-header"><span>Uniqueness</span> <span class="dim-score" style="color:{get_color(score.uniqueness_score if score else 0)}">{f"{score.uniqueness_score:.1f}" if score else 0}</span></div>
                    <div class="dim-desc">{get_score_description("Uniqueness", score.uniqueness_score if score else 0)}</div>
                </div>
                <div class="dim-card">
                    <div class="dim-header"><span>Timeliness</span> <span class="dim-score" style="color:{get_color(score.timeliness_score if score else 0)}">{f"{score.timeliness_score:.1f}" if score else 0}</span></div>
                    <div class="dim-desc">{get_score_description("Timeliness", score.timeliness_score if score else 0)}</div>
                </div>
            </div>

            <h2>3. Identified Anomalies & Issues</h2>
            {f"<table><thead><tr><th>Severity</th><th>Category</th><th>Column</th><th>Description</th></tr></thead><tbody>{issues_html}</tbody></table>" if issues else "<p>No critical anomalies detected.</p>"}

            <h2>4. Actionable Recommendations</h2>
            {f"<ul class='recs'>{recs_html}</ul>" if recommendations else "<p>No recommendations available at this time.</p>"}

        </div>
    </body>
    </html>
    """
    return HTMLResponse(content=html_content, headers={"Content-Disposition": f"attachment; filename=report_{dataset_id}.html"})


