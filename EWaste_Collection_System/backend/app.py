from flask import Flask, render_template, request, redirect, session, flash
import mysql.connector
from datetime import datetime
from config import *


app = Flask(
    __name__,
    template_folder="../frontend/templates",
    static_folder="../frontend/static",
    static_url_path="/static"
)
app.secret_key = SECRET_KEY

# MySQL Connection
db = mysql.connector.connect(
    host=MYSQL_HOST,
    user=MYSQL_USER,
    password=MYSQL_PASSWORD,
    database=MYSQL_DATABASE
)
cursor = db.cursor()

# ---------------- HOME ---------------- #

@app.route('/')
def home():
    return render_template('index.html')

# ---------------- REGISTER ---------------- #

@app.route('/register')
def register():
    return render_template('register.html')


@app.route('/register_user', methods=['POST'])
def register_user():

    name = request.form['name']
    email = request.form['email']
    phone = request.form['phone']
    password = request.form['password']

    sql = """
    INSERT INTO users(name,email,phone,password)
    VALUES(%s,%s,%s,%s)
    """

    cursor.execute(sql, (name, email, phone, password))
    db.commit()

    flash("Registration Successful")
    return redirect('/login')

# ---------------- LOGIN ---------------- #

@app.route('/login')
def login():
    return render_template('login.html')


@app.route('/login_user', methods=['POST'])
def login_user():

    email = request.form['email']
    password = request.form['password']

    sql = """
    SELECT name, email
    FROM users
    WHERE email=%s AND password=%s
    """

    cursor.execute(sql, (email, password))
    user = cursor.fetchone()

    if user:
        session['name'] = user[0]
        session['email'] = user[1]
        return redirect('/dashboard')

    flash("Invalid Email or Password")
    return redirect('/login')

# ---------------- DASHBOARD ---------------- #

@app.route('/dashboard')
def dashboard():

    if 'email' not in session:
        return redirect('/login')

    email = session['email']

    cursor.execute("SELECT COUNT(*) FROM pickup_requests WHERE user_email=%s", (email,))
    total_pickups = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM pickup_requests WHERE user_email=%s AND status='Completed'", (email,))
    completed_pickups = cursor.fetchone()[0]

    cursor.execute("SELECT points FROM rewards WHERE user_email=%s", (email,))
    points_res = cursor.fetchone()
    points = points_res[0] if points_res else 0

    co2_saved = completed_pickups * 12.5

    return render_template(
        'dashboard.html',
        total_pickups=total_pickups,
        completed_pickups=completed_pickups,
        points=points,
        co2_saved=co2_saved,
        now=datetime.now()
    )


# ---------------- LOGOUT ---------------- #

@app.route('/logout')
def logout():

    session.clear()

    return redirect('/')
# ---------------- PICKUP PAGE ---------------- #

@app.route('/pickup')
def pickup():

    if 'email' not in session:
        return redirect('/login')

    return render_template('request_pickup.html')


# ---------------- SAVE PICKUP ---------------- #

@app.route('/save_pickup', methods=['POST'])
def save_pickup():

    if 'email' not in session:
        return redirect('/login')

    user_email = session['email']
    waste = request.form['waste']
    quantity = request.form['quantity']
    pickup_date = request.form['date']
    address = request.form['address']

    sql = """
    INSERT INTO pickup_requests
    (user_email, waste_type, quantity, pickup_date, address, status)
    VALUES (%s,%s,%s,%s,%s,%s)
    """

    values = (
        user_email,
        waste,
        quantity,
        pickup_date,
        address,
        "Pending"
    )

    cursor.execute(sql, values)
    db.commit()

    flash("Pickup Request Submitted Successfully")

    return redirect('/dashboard')


# ---------------- TRACK REQUEST ---------------- #

@app.route('/track')
def track():

    if 'email' not in session:
        return redirect('/login')

    email = session['email']

    sql = "SELECT * FROM pickup_requests WHERE user_email=%s"

    cursor.execute(sql, (email,))

    data = cursor.fetchall()

    return render_template("track.html", data=data)


# ---------------- REWARDS ---------------- #

@app.route('/rewards')
def rewards():

    if 'email' not in session:
        return redirect('/login')

    email = session['email']

    cursor.execute(
        "SELECT * FROM rewards WHERE user_email=%s",
        (email,)
    )

    reward = cursor.fetchone()

    return render_template(
        "rewards.html",
        reward=reward
    )


# ---------------- CONTACT ---------------- #

@app.route('/contact')
def contact():
    return render_template("contact.html")
# ---------------- ADMIN LOGIN ---------------- #

@app.route('/admin')
def admin():
    return render_template("admin_login.html")


@app.route('/admin_login', methods=['POST'])
def admin_login():

    username = request.form['username']
    password = request.form['password']

    sql = """
    SELECT * FROM admin
    WHERE username=%s AND password=%s
    """

    cursor.execute(sql, (username, password))

    admin = cursor.fetchone()

    if admin:
        session['admin'] = username
        return redirect('/admin_dashboard')

    flash("Invalid Admin Login")
    return redirect('/admin')


# ---------------- ADMIN DASHBOARD ---------------- #

@app.route('/admin_dashboard')
def admin_dashboard():

    if 'admin' not in session:
        return redirect('/admin')

    # Fetch total users
    cursor.execute("SELECT COUNT(*) FROM users")
    total_users = cursor.fetchone()[0]
    
    # Fetch total requests
    cursor.execute("SELECT COUNT(*) FROM pickup_requests")
    total_requests = cursor.fetchone()[0]
    
    # Fetch requests group by status for charts
    cursor.execute("SELECT status, COUNT(*) FROM pickup_requests GROUP BY status")
    status_rows = cursor.fetchall()
    status_data = {row[0]: row[1] for row in status_rows}
    
    # Fetch requests group by waste_type for charts
    cursor.execute("SELECT waste_type, COUNT(*) FROM pickup_requests GROUP BY waste_type")
    waste_rows = cursor.fetchall()
    waste_data = {row[0]: row[1] for row in waste_rows}
    
    return render_template(
        "admin_dashboard.html",
        total_users=total_users,
        total_requests=total_requests,
        status_data=status_data,
        waste_data=waste_data
    )


# ---------------- VIEW USERS ---------------- #

@app.route('/view_users')
def view_users():

    if 'admin' not in session:
        return redirect('/admin')

    cursor.execute("SELECT * FROM users")

    users = cursor.fetchall()

    return render_template("users.html", users=users)


# ---------------- VIEW REQUESTS ---------------- #

@app.route('/view_requests')
def view_requests():

    if 'admin' not in session:
        return redirect('/admin')

    cursor.execute("SELECT * FROM pickup_requests")

    requests = cursor.fetchall()

    return render_template("requests.html", requests=requests)
# ---------------- APPROVE REQUEST ---------------- #

@app.route('/approve/<int:id>')
def approve(id):

    if 'admin' not in session:
        return redirect('/admin')

    cursor.execute(
        "UPDATE pickup_requests SET status=%s WHERE id=%s",
        ("Approved", id)
    )
    db.commit()

    return redirect('/view_requests')


# ---------------- REJECT REQUEST ---------------- #

@app.route('/reject/<int:id>')
def reject(id):

    if 'admin' not in session:
        return redirect('/admin')

    cursor.execute(
        "UPDATE pickup_requests SET status=%s WHERE id=%s",
        ("Rejected", id)
    )
    db.commit()

    return redirect('/view_requests')


# ---------------- COMPLETE REQUEST ---------------- #

@app.route('/complete/<int:id>')
def complete(id):

    if 'admin' not in session:
        return redirect('/admin')

    # Update request status
    cursor.execute(
        "UPDATE pickup_requests SET status=%s WHERE id=%s",
        ("Completed", id)
    )
    db.commit()

    # Get user email
    cursor.execute(
        "SELECT user_email FROM pickup_requests WHERE id=%s",
        (id,)
    )

    result = cursor.fetchone()

    if result:
        email = result[0]

        # Check rewards table
        cursor.execute(
            "SELECT * FROM rewards WHERE user_email=%s",
            (email,)
        )

        reward = cursor.fetchone()

        if reward:
            cursor.execute(
                "UPDATE rewards SET points = points + 10 WHERE user_email=%s",
                (email,)
            )
        else:
            cursor.execute(
                "INSERT INTO rewards(user_email, points) VALUES(%s,%s)",
                (email, 10)
            )

        db.commit()

    return redirect('/view_requests')


# ---------------- START APPLICATION ---------------- #
@app.route('/faq')
def faq():
    return render_template("faq.html")


@app.route('/about')
def about():
    return render_template("about.html")


# ---------------- USER PROFILE ---------------- #

@app.route('/profile', methods=['GET', 'POST'])
def profile():
    if 'email' not in session:
        return redirect('/login')
        
    email = session['email']
    
    if request.method == 'POST':
        name = request.form['name']
        phone = request.form['phone']
        password = request.form['password']
        
        cursor.execute(
            "UPDATE users SET name=%s, phone=%s, password=%s WHERE email=%s",
            (name, phone, password, email)
        )
        db.commit()
        
        flash("Profile Updated Successfully")
        return redirect('/profile')
        
    # GET: fetch user details
    cursor.execute("SELECT name, phone, password FROM users WHERE email=%s", (email,))
    user_details = cursor.fetchone()
    
    return render_template(
        "profile.html",
        name=user_details[0],
        phone=user_details[1],
        password=user_details[2],
        email=email
    )


if __name__ == "__main__":
    app.run(debug=True)

    