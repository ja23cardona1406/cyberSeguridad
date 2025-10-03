from fastapi import FastAPI
from pydantic import BaseModel
from jinja2 import Template

app = FastAPI(title="SecScan Reporting", version="0.1.0")

REPORT_HTML = Template('''
<!doctype html>
<html><head><meta charset="utf-8"><title>Reporte SecScan</title></head>
<body>
<h1>Resumen de Scan {{ scan.id }}</h1>
<p>Estado: {{ scan.status }}</p>
<h2>Hallazgos</h2>
<ul>
{% for f in findings %}
<li><b>[{{ f.severity|upper }}]</b> {{ f.title }} — {{ f.description }}</li>
{% endfor %}
</ul>
</body></html>
''')

class ReportReq(BaseModel):
    scan: dict
    findings: list[dict]

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/render/html")
def render_html(req: ReportReq):
    return {"html": REPORT_HTML.render(scan=req.scan, findings=req.findings)}
