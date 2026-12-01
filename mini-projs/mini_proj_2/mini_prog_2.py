import os
import secrets
import json
from pathlib import Path
# all import stuff that is needed
from flask import Flask, jsonify, render_template, request, redirect, url_for, session, send_from_directory

app = Flask(__name__)

app.secret_key = os.environ.get("FLASK_SECRET_KEY") or secrets.token_hex(32) # needed for storage json thing? i had to look up what this does

data_thing = os.path.join(app.instance_path, "survey_saveJ.json")

# the default route
@app.route("/")
def index():
      return render_template("index.html")

