from flask import Flask, request, jsonify, session, send_from_directory
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import json
import os
from datetime import datetime
import uuid
from database import Database
from dotenv import load_dotenv

load_dotenv('config.env')

app = Flask(__name__)
app.secret_key = os.getenv('SECRET_KEY', 'your-secret-key-here')
CORS(app, supports_credentials=True, origins=['http://localhost:5000', 'http://127.0.0.1:5000'])

# Khởi tạo database
db = Database()

# Serve static files
@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/<path:filename>')
def static_files(filename):
    return send_from_directory('.', filename)

@app.route('/api/test', methods=['GET'])
def test_connection():
    return jsonify({'message': 'Backend is working!', 'status': 'success'})

# API Routes
@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    role = data.get('role', 'student')
    className = data.get('className')
    avatar = data.get('avatar', '')

    if not username or not password:
        return jsonify({'error': 'Thiếu thông tin đăng ký'}), 400

    # Kiểm tra user đã tồn tại
    existing_user = db.get_user_by_username(username, role)
    if existing_user:
        return jsonify({'error': 'Tên người dùng đã tồn tại'}), 400

    # Tạo user mới
    hashed_password = generate_password_hash(password)
    user_id = db.create_user(username, hashed_password, role, className, avatar)

    return jsonify({'message': 'Đăng ký thành công', 'user_id': user_id}), 201

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    role = data.get('role', 'student')

    if not username or not password:
        return jsonify({'error': 'Thiếu thông tin đăng nhập'}), 400

    user = db.get_user_by_username(username, role)

    if not user or not check_password_hash(user['password'], password):
        return jsonify({'error': 'Sai tên đăng nhập hoặc mật khẩu'}), 401

    # Tạo session
    session['user_id'] = user['id']
    session['username'] = user['username']
    session['role'] = user['role']

    return jsonify({
        'message': 'Đăng nhập thành công',
        'user': {
            'id': user['id'],
            'username': user['username'],
            'role': user['role'],
            'className': user['class_name'],
            'avatar': user['avatar'],
            'points': user['points']
        }
    })

@app.route('/api/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify({'message': 'Đăng xuất thành công'})

@app.route('/api/projects', methods=['GET'])
def get_projects():
    if 'user_id' not in session:
        return jsonify({'error': 'Chưa đăng nhập'}), 401

    projects = db.get_user_projects(session['user_id'])
    return jsonify(projects)

@app.route('/api/projects', methods=['POST'])
def save_project():
    if 'user_id' not in session:
        return jsonify({'error': 'Chưa đăng nhập'}), 401

    data = request.get_json()
    project_name = data.get('name')
    project_data = data.get('data')
    project_type = data.get('type', 'blockly')

    if not project_name or not project_data:
        return jsonify({'error': 'Thiếu thông tin dự án'}), 400

    project_id = db.save_project(session['user_id'], project_name, project_data, project_type)

    return jsonify({'message': 'Lưu dự án thành công', 'project_id': project_id}), 201

@app.route('/api/projects/<project_id>', methods=['PUT'])
def update_project(project_id):
    if 'user_id' not in session:
        return jsonify({'error': 'Chưa đăng nhập'}), 401

    data = request.get_json()
    success = db.update_project(project_id, session['user_id'], data.get('name'), data.get('data'))
    
    if not success:
        return jsonify({'error': 'Không tìm thấy dự án'}), 404

    return jsonify({'message': 'Cập nhật dự án thành công'})

@app.route('/api/projects/<project_id>', methods=['DELETE'])
def delete_project(project_id):
    if 'user_id' not in session:
        return jsonify({'error': 'Chưa đăng nhập'}), 401

    success = db.delete_project(project_id, session['user_id'])
    
    if not success:
        return jsonify({'error': 'Không tìm thấy dự án'}), 404
    
    return jsonify({'message': 'Xóa dự án thành công'})

@app.route('/api/rewards/add-points', methods=['POST'])
def add_points():
    if 'user_id' not in session:
        return jsonify({'error': 'Chưa đăng nhập'}), 401

    data = request.get_json()
    points = data.get('points', 0)
    reason = data.get('reason', '')

    db.update_user_points(session['user_id'], points)
    
    # Lấy thông tin user sau khi cập nhật
    user = db.get_user_by_id(session['user_id'])
    badges = db.get_user_badges(session['user_id'])

    return jsonify({
        'message': f'Thêm {points} điểm thành công',
        'new_points': user['points'],
        'badges': [badge['id'] for badge in badges]
    })

@app.route('/api/lessons', methods=['GET'])
def get_lessons():
    className = request.args.get('class', '1')
    lessons = db.get_lessons_by_class(className)
    return jsonify(lessons)

@app.route('/api/lessons/all', methods=['GET'])
def get_all_lessons():
    if 'user_id' not in session or session.get('role') != 'teacher':
        return jsonify({'error': 'Không có quyền truy cập'}), 403
    
    lessons = db.get_all_lessons()
    return jsonify(lessons)

@app.route('/api/questions/<lesson_id>', methods=['GET'])
def get_questions(lesson_id):
    questions = db.get_questions_by_lesson(lesson_id)
    return jsonify(questions)

@app.route('/api/questions', methods=['GET'])
def get_all_questions():
    if 'user_id' not in session or session.get('role') != 'teacher':
        return jsonify({'error': 'Không có quyền truy cập'}), 403
    
    questions = db.get_all_questions()
    return jsonify(questions)

@app.route('/api/questions', methods=['POST'])
def create_question():
    if 'user_id' not in session or session.get('role') != 'teacher':
        return jsonify({'error': 'Không có quyền truy cập'}), 403
    
    data = request.get_json()
    lesson_id = data.get('lesson_id')
    question_text = data.get('question_text')
    option_a = data.get('option_a')
    option_b = data.get('option_b')
    option_c = data.get('option_c')
    option_d = data.get('option_d')
    correct_answer = data.get('correct_answer')
    explanation = data.get('explanation', '')
    points = data.get('points', 5)

    if not all([lesson_id, question_text, option_a, option_b, option_c, option_d, correct_answer]):
        return jsonify({'error': 'Thiếu thông tin câu hỏi'}), 400

    question_id = db.create_question(lesson_id, question_text, option_a, option_b, option_c, option_d, correct_answer, explanation, points)
    
    if question_id:
        return jsonify({'message': 'Tạo câu hỏi thành công', 'question_id': question_id}), 201
    else:
        return jsonify({'error': 'Lỗi tạo câu hỏi'}), 500

@app.route('/api/questions/<question_id>', methods=['PUT'])
def update_question(question_id):
    if 'user_id' not in session or session.get('role') != 'teacher':
        return jsonify({'error': 'Không có quyền truy cập'}), 403
    
    data = request.get_json()
    success = db.update_question(
        question_id,
        data.get('question_text'),
        data.get('option_a'),
        data.get('option_b'),
        data.get('option_c'),
        data.get('option_d'),
        data.get('correct_answer'),
        data.get('explanation', ''),
        data.get('points', 5)
    )
    
    if success:
        return jsonify({'message': 'Cập nhật câu hỏi thành công'})
    else:
        return jsonify({'error': 'Lỗi cập nhật câu hỏi'}), 500

@app.route('/api/questions/<question_id>', methods=['DELETE'])
def delete_question(question_id):
    if 'user_id' not in session or session.get('role') != 'teacher':
        return jsonify({'error': 'Không có quyền truy cập'}), 403
    
    success = db.delete_question(question_id)
    
    if success:
        return jsonify({'message': 'Xóa câu hỏi thành công'})
    else:
        return jsonify({'error': 'Lỗi xóa câu hỏi'}), 500

@app.route('/api/quiz/submit', methods=['POST'])
def submit_quiz():
    if 'user_id' not in session:
        return jsonify({'error': 'Chưa đăng nhập'}), 401
    
    try:
        data = request.get_json()
        lesson_id = data.get('lesson_id')
        answers = data.get('answers', [])
        time_taken = data.get('time_taken', 0)
        
        if not lesson_id:
            return jsonify({'error': 'Thiếu lesson_id'}), 400
        
        # Lấy tất cả câu hỏi của bài học
        questions = db.get_questions_by_lesson(lesson_id)
        if not questions:
            return jsonify({'error': 'Không tìm thấy câu hỏi cho bài học này'}), 404
        
        # Tính điểm và lưu kết quả
        total_points = 0
        correct_answers = 0
        total_questions = len(questions)
        points_earned = 0
        
        for i, question in enumerate(questions):
            user_answer = answers[i] if i < len(answers) else None
            is_correct = user_answer == question['correct_answer'] if user_answer else False
            
            if is_correct:
                correct_answers += 1
                points_earned += question['points']
            
            total_points += question['points']
            
            # Lưu kết quả từng câu hỏi
            db.save_quiz_result(
                user_id=session['user_id'],
                lesson_id=lesson_id,
                question_id=question['id'],
                selected_answer=user_answer or 'N/A',
                is_correct=is_correct,
                points_earned=question['points'] if is_correct else 0
            )
        
        # Cập nhật điểm cho user
        db.add_user_points(session['user_id'], points_earned)
        
        # Lưu tiến độ học tập
        db.save_learning_progress(
            user_id=session['user_id'],
            lesson_id=lesson_id,
            completed=True,
            score=points_earned,
            completed_at=datetime.now()
        )
        
        return jsonify({
            'success': True,
            'score': points_earned,
            'total_points': total_points,
            'correct_answers': correct_answers,
            'total_questions': total_questions,
            'time_taken': time_taken,
            'points_earned': points_earned,
            'accuracy': round((correct_answers / total_questions) * 100, 1) if total_questions > 0 else 0
        })
        
    except Exception as e:
        print(f"Error submitting quiz: {e}")
        return jsonify({'error': 'Lỗi khi nộp bài'}), 500

@app.route('/api/quiz/results', methods=['GET'])
def get_quiz_results():
    if 'user_id' not in session:
        return jsonify({'error': 'Chưa đăng nhập'}), 401
    
    try:
        user_role = session.get('role', 'student')
        
        if user_role == 'teacher':
            # Giáo viên xem tất cả kết quả
            results = db.get_all_quiz_results()
        else:
            # Học sinh chỉ xem kết quả của mình
            results = db.get_user_quiz_results(session['user_id'])
        
        return jsonify(results)
        
    except Exception as e:
        print(f"Error getting quiz results: {e}")
        return jsonify({'error': 'Lỗi khi lấy kết quả'}), 500

@app.route('/api/quiz/results/lesson/<lesson_id>', methods=['GET'])
def get_quiz_results_by_lesson(lesson_id):
    if 'user_id' not in session or session.get('role') != 'teacher':
        return jsonify({'error': 'Không có quyền truy cập'}), 403
    
    try:
        results = db.get_quiz_results_by_lesson(lesson_id)
        return jsonify(results)
        
    except Exception as e:
        print(f"Error getting lesson results: {e}")
        return jsonify({'error': 'Lỗi khi lấy kết quả bài học'}), 500

@app.route('/api/students', methods=['GET'])
def get_students():
    if 'user_id' not in session or session.get('role') != 'teacher':
        return jsonify({'error': 'Không có quyền truy cập'}), 403
    
    class_name = request.args.get('class')
    if class_name:
        students = db.get_students_by_class(class_name)
    else:
        students = db.get_all_students()
    
    return jsonify(students)

@app.route('/api/progress', methods=['GET'])
def get_progress():
    if 'user_id' not in session:
        return jsonify({'error': 'Chưa đăng nhập'}), 401

    if session.get('role') == 'teacher':
        # Giáo viên xem tất cả tiến độ
        progress = db.get_all_progress()
    else:
        # Học sinh chỉ xem tiến độ của mình
        progress = db.get_user_progress(session['user_id'])
    
    return jsonify(progress)

@app.route('/api/progress/save', methods=['POST'])
def save_progress():
    if 'user_id' not in session:
        return jsonify({'error': 'Chưa đăng nhập'}), 401

    data = request.get_json()
    lesson_id = data.get('lesson_id')
    completed = data.get('completed', True)
    score = data.get('score', 0)

    if not lesson_id:
        return jsonify({'error': 'Thiếu lesson_id'}), 400

    db.save_learning_progress(session['user_id'], lesson_id, completed, score)
    return jsonify({'message': 'Lưu tiến độ thành công'})

@app.route('/api/code-executions', methods=['GET'])
def get_code_executions():
    if 'user_id' not in session:
        return jsonify({'error': 'Chưa đăng nhập'}), 401

    if session.get('role') == 'teacher':
        # Giáo viên xem tất cả code executions
        executions = db.get_all_code_executions()
    else:
        # Học sinh chỉ xem code executions của mình
        executions = db.get_code_executions_by_user(session['user_id'])
    
    return jsonify(executions)

@app.route('/api/statistics', methods=['GET'])
def get_statistics():
    if 'user_id' not in session or session.get('role') != 'teacher':
        return jsonify({'error': 'Không có quyền truy cập'}), 403
    
    try:
        stats = db.get_statistics()
        return jsonify(stats)
        
    except Exception as e:
        print(f"Error getting statistics: {e}")
        return jsonify({'error': 'Lỗi khi lấy thống kê'}), 500

@app.route('/api/run-code', methods=['POST'])
def run_code():
    if 'user_id' not in session:
        return jsonify({'error': 'Chưa đăng nhập'}), 401

    data = request.get_json()
    code = data.get('code', '')
    language = data.get('language', 'javascript')
    project_id = data.get('project_id')
    
    # Đây là môi trường chạy code đơn giản
    # Trong thực tế, bạn nên sử dụng Judge0 API hoặc Docker sandbox
    try:
        if language == 'javascript':
            # Tạo một context an toàn để chạy JavaScript
            result = {'output': 'Code executed successfully', 'error': None}
        elif language == 'python':
            result = {'output': 'Python code would be executed here', 'error': None}
        else:
            result = {'output': '', 'error': 'Unsupported language'}
        
        # Log code execution
        db.log_code_execution(
            session['user_id'], 
            code, 
            language, 
            result['output'], 
            result['error'], 
            project_id
        )
            
        return jsonify(result)
    except Exception as e:
        error_msg = str(e)
        db.log_code_execution(session['user_id'], code, language, '', error_msg, project_id)
        return jsonify({'output': '', 'error': error_msg})

@app.route('/api/user/badges', methods=['GET'])
def get_user_badges():
    if 'user_id' not in session:
        return jsonify({'error': 'Chưa đăng nhập'}), 401

    badges = db.get_user_badges(session['user_id'])
    return jsonify(badges)

@app.route('/api/user/current', methods=['GET'])
def get_current_user():
    if 'user_id' not in session:
        return jsonify({'error': 'Chưa đăng nhập'}), 401

    user = db.get_user_by_id(session['user_id'])
    if not user:
        return jsonify({'error': 'Không tìm thấy thông tin người dùng'}), 404

    return jsonify({
        'id': user['id'],
        'username': user['username'],
        'role': user['role'],
        'className': user['class_name'],
        'avatar': user['avatar'],
        'points': user['points']
    })

if __name__ == '__main__':
    # Khởi tạo database khi chạy app
    try:
        db.init_database()
        print("Database initialized successfully!")
    except Exception as e:
        print(f"Error initializing database: {e}")
     
    app.run(debug=True, port=5000) 