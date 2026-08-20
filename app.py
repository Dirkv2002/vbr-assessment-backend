import os
from datetime import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS
import smtplib
from email.mime.text import MIMEText

app = Flask(__name__)
CORS(app)  # allows your GitHub Pages site to call this backend

# ---------------- CONFIG ----------------
# These are read from environment variables you set on your hosting
# platform (Render, etc.) - never hard-code real credentials in this file.
SENDER_EMAIL = os.environ.get("communicare.assessments@gmail.com", "")
SENDER_PASSWORD = os.environ.get("hskn vjva znxt jsae", "")
ADMIN_EMAIL = os.environ.get("dvermeulen@communicare.org.za", "")

# ---------------- HOME (health check) ----------------
@app.route("/")
def home():
    return "VBR Assessment backend is running."

# ---------------- REPORT BUILDER ----------------
def build_report(data):
    candidate = data.get("candidate", {})
    timed_out = data.get("timedOut", False)
    time_used = data.get("timeUsedSeconds", 0)
    time_left = data.get("timeLeftSeconds", 0)
    total_correct = data.get("totalCorrect", 0)
    total_questions = data.get("totalQuestions", 0)
    score_by_section = data.get("scoreBySection", {})
    detailed = data.get("detailedAnswers", [])

    overall_pct = round((total_correct / total_questions) * 100, 1) if total_questions else 0
    minutes_used = time_used // 60
    seconds_used = time_used % 60

    submitted_at = datetime.now().strftime("%d %B %Y, %H:%M")

    # ---- Section summary rows ----
    section_rows = ""
    for section_title, s in score_by_section.items():
        pct = round((s["correct"] / s["total"]) * 100, 1) if s["total"] else 0
        section_rows += f"""
        <tr>
            <td style="padding:8px 12px; border-bottom:1px solid #e3e8f0;">{section_title}</td>
            <td style="padding:8px 12px; border-bottom:1px solid #e3e8f0; text-align:center;">{s['correct']} / {s['total']}</td>
            <td style="padding:8px 12px; border-bottom:1px solid #e3e8f0; text-align:center;">{pct}%</td>
        </tr>
        """

    # ---- Detailed question breakdown, grouped by section ----
    detail_html = ""
    current_section = None
    for item in detailed:
        if item["section"] != current_section:
            current_section = item["section"]
            detail_html += f"""
            <h4 style="margin:22px 0 8px; color:#0078d4;">{current_section}</h4>
            """
        badge_color = "#107c10" if item["isCorrect"] else "#c0270f"
        badge_text = "Correct" if item["isCorrect"] else "Incorrect"
        detail_html += f"""
        <div style="border:1px solid #e3e8f0; border-radius:8px; padding:12px 14px; margin-bottom:8px; background:#fafafa;">
            <div style="font-weight:600; margin-bottom:6px;">{item['prompt']}</div>
            <div style="font-size:13px; color:#444;">
                Candidate answer: <b>{item['given']}</b> &nbsp;|&nbsp;
                Correct answer: <b>{item['correct']}</b> &nbsp;
                <span style="background:{badge_color}; color:#fff; padding:2px 8px; border-radius:10px; font-size:11px; font-weight:700;">{badge_text}</span>
            </div>
        </div>
        """

    timeout_note = (
        '<p style="color:#c0270f; font-weight:600;">⚠ This assessment was auto-submitted because the 35-minute timer reached zero.</p>'
        if timed_out else ""
    )

    report = f"""
    <html>
    <body style="font-family:'Segoe UI', Arial, sans-serif; background:#eef3f8; padding:20px;">
        <div style="max-width:800px; margin:auto; background:white; padding:28px; border-radius:12px; box-shadow:0 4px 12px rgba(0,0,0,0.08);">

            <h2 style="color:#0078d4; margin-bottom:4px;">Verbal & Logical Reasoning Assessment Report</h2>
            <p style="color:#888; margin-top:0;">Submitted: {submitted_at}</p>

            {timeout_note}

            <hr style="margin:18px 0; border:none; border-top:1px solid #e3e8f0;">

            <h3 style="margin-bottom:10px;">Candidate Details</h3>
            <table style="width:100%; border-collapse:collapse; font-size:14px;">
                <tr><td style="padding:4px 0; color:#666; width:140px;">Name</td><td>{candidate.get('name','')}</td></tr>
                <tr><td style="padding:4px 0; color:#666;">Surname</td><td>{candidate.get('surname','')}</td></tr>
                <tr><td style="padding:4px 0; color:#666;">Race</td><td>{candidate.get('race','')}</td></tr>
                <tr><td style="padding:4px 0; color:#666;">Age</td><td>{candidate.get('age','')}</td></tr>
                <tr><td style="padding:4px 0; color:#666;">Gender</td><td>{candidate.get('gender','')}</td></tr>
            </table>

            <hr style="margin:18px 0; border:none; border-top:1px solid #e3e8f0;">

            <h3 style="margin-bottom:10px;">Overall Result</h3>
            <p style="font-size:15px;">
                <b>{total_correct} / {total_questions}</b> correct (<b>{overall_pct}%</b>) &nbsp;|&nbsp;
                Time used: <b>{minutes_used}m {seconds_used}s</b> of 35m &nbsp;|&nbsp;
                Time remaining at submission: <b>{time_left}s</b>
            </p>

            <h3 style="margin-bottom:10px;">Score by Section</h3>
            <table style="width:100%; border-collapse:collapse; font-size:14px;">
                <tr style="background:#f7f9fc;">
                    <th style="padding:8px 12px; text-align:left;">Section</th>
                    <th style="padding:8px 12px; text-align:center;">Correct</th>
                    <th style="padding:8px 12px; text-align:center;">%</th>
                </tr>
                {section_rows}
            </table>

            <h3 style="margin:24px 0 6px;">Question-by-Question Breakdown</h3>
            {detail_html}

        </div>
    </body>
    </html>
    """

    return report

# ---------------- SUBMIT ----------------
@app.route("/submit", methods=["POST"])
def submit():
    data = request.json
    report = build_report(data)

    candidate = data.get("candidate", {})
    subject = f"VBR Assessment Result - {candidate.get('name','')} {candidate.get('surname','')}"

    msg = MIMEText(report, "html")
    msg["Subject"] = subject
    msg["From"] = SENDER_EMAIL
    msg["To"] = ADMIN_EMAIL

    try:
        server = smtplib.SMTP("smtp.gmail.com", 587)
        server.starttls()
        server.login(SENDER_EMAIL, SENDER_PASSWORD)
        server.sendmail(SENDER_EMAIL, ADMIN_EMAIL, msg.as_string())
        server.quit()
        return jsonify({"status": "email sent"})
    except Exception as e:
        print("EMAIL ERROR:", e)
        return jsonify({"status": "failed", "error": str(e)}), 500

# ---------------- RUN (local testing only) ----------------
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
