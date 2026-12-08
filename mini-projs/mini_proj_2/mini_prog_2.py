import os
import secrets
import time
from flask import Flask, jsonify, render_template, request, redirect, url_for, session, send_from_directory
from flask_pymongo import PyMongo
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)

mongo_uri = os.environ.get("MONGODB_URI")
if not mongo_uri:
    raise RuntimeError("MONGODB_URI must be set in the environment or .env file.")

app.config["MONGO_URI"] = mongo_uri

mongo = PyMongo(app)
mongo_database = mongo.cx["CART351"]
survey_collection = mongo_database["Miniproject"]

app.secret_key = os.environ.get("FLASK_SECRET_KEY") or secrets.token_hex(32) # needed for storage json thing? i had to look up what this does

questionLab = {
    "Question 1": "Name",
    "Question 2": "Has pets",
    "Question 3": "Single",
    "Question 4": "Usual eating place",
    "Question 5": "Shampoo",
    "Question 6": "Usual sleep time",
    "Question 7": "Number of roommates",
    "Question 8": "Spare key location",
    "Question 9": "Shoe size",
    "Question 10": "Thinks that they can be found with this data",
}

# the default route
@app.route("/")
def index():
      return render_template("index.html")

@app.route("/underground.html")
def underground():
    return render_template("underground.html", submissions=survey_collection.find({"name": {"$exists": True}}), question_labels=questionLab)

@app.route("/undergroundTwo.html")
def undergroundTwo():
    #resets
    session.pop("game_results", None)
    session.pop("delete_message", None)
    session.pop("data_wiped", None)
    session["game_started_at"] = time.time()
    return render_template("undergroundTwo.html")

@app.route("/first-gif") #image stuff
def first_gif():
    return send_from_directory(os.path.join(app.root_path, "images"), "first-0001.gif")

#image stuff
@app.route("/question-gif/<path:filename>")
def question_gif(filename):
    return send_from_directory(os.path.join(app.root_path, "images"), filename)

#all questions, and the route they will take to the next question aka 1-2 2-3 3-4, etc also gets the answers prepped for the handle question func
@app.route("/QuestionOne.html", methods=["GET", "POST"])
def QuestionOne():
    return handle_question("QuestionOne.html", "question_1_answer", "QuestionTwo")


@app.route("/QuestionTwo.html", methods=["GET", "POST"])
def QuestionTwo():
    return handle_question("QuestionTwo.html", "question_2_answer", "QuestionThree")


@app.route("/QuestionThree.html", methods=["GET", "POST"])
def QuestionThree():
    return handle_question("QuestionThree.html", "question_3_answer", "QuestionFour")


@app.route("/QuestionFour.html", methods=["GET", "POST"])
def QuestionFour():
    return handle_question("QuestionFour.html", "question_4_answer", "QuestionFive")


@app.route("/QuestionFive.html", methods=["GET", "POST"])
def QuestionFive():
    return handle_question("QuestionFive.html", "question_5_answer", "QuestionSix")


@app.route("/QuestionSix.html", methods=["GET", "POST"])
def QuestionSix():
    return handle_question("QuestionSix.html", "question_6_answer", "QuestionSeven")


@app.route("/QuestionSeven.html", methods=["GET", "POST"])
def QuestionSeven():
    return handle_question("QuestionSeven.html", "question_7_answer", "QuestionEight")


@app.route("/QuestionEight.html", methods=["GET", "POST"])
def QuestionEight():
    return handle_question("QuestionEight.html", "question_8_answer", "QuestionNine")


@app.route("/QuestionNine.html", methods=["GET", "POST"])
def QuestionNine():
    return handle_question("QuestionNine.html", "question_9_answer", "QuestionTen")


@app.route("/QuestionTen.html", methods=["GET", "POST"])
def QuestionTen():
    return handle_question("QuestionTen.html", "question_10_answer")

#handles questions as in the name basically shows a question and saves the answer then gives the next question
def handle_question(template_name, answer_key, next_question=None):
    if request.method == "POST":
        answer = request.form.get("answer", "").strip()
        if answer_key == "question_1_answer" and not answer:
            return render_template(
                template_name,
                answer=answer,
                error="Please enter your name.",
            )

        session[answer_key] = answer

        if next_question:
            return redirect(url_for(next_question)) #loop till no more questions left, if not then the game starts

        answers = collect_answers()
        session["survey_id"] = save_answers(answers)
        return redirect(url_for("underground"))

    return render_template( #obv
        template_name,
        answer=session.get(answer_key, ""),
    )

def collect_answers():
    return {
        "Question 1": session.get("question_1_answer", ""),
        "Question 2": session.get("question_2_answer", ""),
        "Question 3": session.get("question_3_answer", ""),
        "Question 4": session.get("question_4_answer", ""),
        "Question 5": session.get("question_5_answer", ""),
        "Question 6": session.get("question_6_answer", ""),
        "Question 7": session.get("question_7_answer", ""),
        "Question 8": session.get("question_8_answer", ""),
        "Question 9": session.get("question_9_answer", ""),
        "Question 10": session.get("question_10_answer", ""),
    }


def save_answers(answers):
    name = answers["Question 1"].strip()
    survey_id = secrets.token_urlsafe(18)
    survey_collection.insert_one({
        "_id": survey_id,
        "name": name,
        "answers": answers,
    })
    return survey_id


def load_answers():
    survey_id = session.get("survey_id")
    if not survey_id:
        return None

    survey = survey_collection.find_one({"_id": survey_id})
    return survey["answers"] if survey else None


@app.route("/evil/secret/final")
def recieve_surv():
    saved_answers = load_answers()
    if saved_answers is None:
        return jsonify(error="No survey answers have been saved yet."), 404

    return jsonify(answers=saved_answers)


@app.route("/game/results", methods=["POST"])
def game_results():
    game_started_at = session.pop("game_started_at", None)
    time_alive = int(time.time() - game_started_at) if game_started_at else 0
    won = time_alive > 60

# GAME STUFF
    session["game_results"] = {
        "won": won,
        "time_alive": int(time_alive),
        }
    return redirect(url_for("game_result_page"))


@app.route("/game/delete-data", methods=["POST"])
def delete_saved_data():
    #gets the game result data from the sesh
    results = session.get("game_results")

    #DONT TOUCH
    if not results or not results.get("won") or session.get("data_wiped"):
        return redirect(url_for("undergroundTwo"))

    name = request.form.get("name", "").strip()
    if not name:
        return render_template(
            "game_results.html",
            results=results,
            error="Enter a name to take away from my collection",
        )
    #new delete of data |  also many deletes every listinng with that name but there will be no multiples of the same name, it just adds under that name tab but because its deleting both the mongos 
    deleted_count_thing = survey_collection.delete_many({"name": name}).deleted_count
    #input handeler 
    if deleted_count_thing:
        session["delete_message"] = f"Got rid of {deleted_count_thing} sweet sweet answers for {name}. they were a personal favorite of mine..."
        session["data_wiped"] = True
        #if names the same
        if session.get("question_1_answer", "").strip() == name:
            session.pop("survey_id", None)
            #loop instead of old pop individual
            for question_number in range(1, 11):
                session.pop(f"question_{question_number}_answer", None)
    else:
        session["delete_message"] = f"didnt find a profile for a {name}. please check capitals... unless you dont want to of course"

    return redirect(url_for("game_result_page"))


#results for game... duh
@app.route("/game/results")
def game_result_page():
    results = session.get("game_results")

    if results is None:
        return redirect(url_for("undergroundTwo"))
    return render_template(
        "game_results.html",
        results=results,
        delete_message=session.pop("delete_message", None),
        deletion_done=session.get("data_wiped", False),
    )

if __name__ == "__main__":
    app.run()