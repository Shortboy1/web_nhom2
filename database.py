import pymysql
import os
from datetime import datetime
import uuid
import json
from dotenv import load_dotenv

load_dotenv('config.env')

class Database:
    def __init__(self):
        self.host = os.getenv('DB_HOST', 'localhost')
        self.user = os.getenv('DB_USER', 'root')
        self.password = os.getenv('DB_PASSWORD', '14082003')
        self.database = os.getenv('DB_NAME', 'programming_learning')
        self.port = int(os.getenv('DB_PORT', 3306))
        self.charset = 'utf8mb4'
    
    def get_connection(self):
        return pymysql.connect(
            host=self.host,
            user=self.user,
            password=self.password,
            database=self.database,
            port=self.port,
            charset=self.charset,
            cursorclass=pymysql.cursors.DictCursor
        )
    
    def init_database(self):
        """Khởi tạo cơ sở dữ liệu từ file SQL"""
        try:
            # Kết nối không chỉ định database để tạo database
            conn = pymysql.connect(
                host=self.host,
                user=self.user,
                password=self.password,
                port=self.port,
                charset=self.charset
            )
            
            with conn.cursor() as cursor:
                # Tạo database nếu chưa tồn tại
                cursor.execute(f"CREATE DATABASE IF NOT EXISTS {self.database}")
                cursor.execute(f"USE {self.database}")
            
            conn.close()
            
            # Đọc và thực thi file SQL
            with open('database.sql', 'r', encoding='utf-8') as f:
                sql_script = f.read()
            
            # Tách các câu lệnh SQL
            statements = sql_script.split(';')
            
            conn = self.get_connection()
            with conn.cursor() as cursor:
                for statement in statements:
                    statement = statement.strip()
                    if statement and not statement.startswith('--'):
                        try:
                            cursor.execute(statement)
                        except Exception as e:
                            print(f"Error executing: {statement[:50]}... - {e}")
            
            conn.commit()
            conn.close()
            print("Database initialized successfully!")
            
        except Exception as e:
            print(f"Error initializing database: {e}")
    
    def create_user(self, username, password, role='student', class_name=None, avatar=''):
        """Tạo người dùng mới"""
        conn = self.get_connection()
        try:
            user_id = str(uuid.uuid4())
            with conn.cursor() as cursor:
                cursor.execute('''
                    INSERT INTO users (id, username, password, role, class_name, avatar, points)
                    VALUES (%s, %s, %s, %s, %s, %s, %s)
                ''', (user_id, username, password, role, class_name, avatar, 0))
            conn.commit()
            return user_id
        finally:
            conn.close()
    
    def get_user_by_username(self, username, role='student'):
        """Lấy thông tin người dùng theo username"""
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                cursor.execute('''
                    SELECT * FROM users WHERE username = %s AND role = %s
                ''', (username, role))
                return cursor.fetchone()
        finally:
            conn.close()
    
    def get_user_by_id(self, user_id):
        """Lấy thông tin người dùng theo ID"""
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                cursor.execute('SELECT * FROM users WHERE id = %s', (user_id,))
                return cursor.fetchone()
        finally:
            conn.close()
    
    def update_user_points(self, user_id, points):
        """Cập nhật điểm cho người dùng"""
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                cursor.execute('UPDATE users SET points = points + %s WHERE id = %s', (points, user_id))
            conn.commit()
            
            # Kiểm tra và thêm badge
            user = self.get_user_by_id(user_id)
            if user:
                self.check_and_add_badges(user_id, user['points'] + points)
        finally:
            conn.close()
    
    def check_and_add_badges(self, user_id, total_points):
        """Kiểm tra và thêm badge dựa trên điểm"""
        badges_to_check = [
            ('beginner', 10),
            ('intermediate', 100),
            ('expert', 500)
        ]
        
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                for badge_id, points_required in badges_to_check:
                    if total_points >= points_required:
                        # Kiểm tra xem đã có badge chưa
                        cursor.execute('''
                            SELECT * FROM user_badges WHERE user_id = %s AND badge_id = %s
                        ''', (user_id, badge_id))
                        if not cursor.fetchone():
                            cursor.execute('''
                                INSERT INTO user_badges (user_id, badge_id)
                                VALUES (%s, %s)
                            ''', (user_id, badge_id))
            conn.commit()
        finally:
            conn.close()
    
    def get_user_badges(self, user_id):
        """Lấy danh sách badge của người dùng"""
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                cursor.execute('''
                    SELECT b.* FROM badges b
                    JOIN user_badges ub ON b.id = ub.badge_id
                    WHERE ub.user_id = %s
                ''', (user_id,))
                return cursor.fetchall()
        finally:
            conn.close()
    
    def save_project(self, user_id, name, data, project_type='blockly'):
        """Lưu dự án mới"""
        conn = self.get_connection()
        try:
            project_id = str(uuid.uuid4())
            with conn.cursor() as cursor:
                cursor.execute('''
                    INSERT INTO projects (id, user_id, name, data, type)
                    VALUES (%s, %s, %s, %s, %s)
                ''', (project_id, user_id, name, data, project_type))
            conn.commit()
            return project_id
        finally:
            conn.close()
    
    def get_user_projects(self, user_id):
        """Lấy danh sách dự án của người dùng"""
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                cursor.execute('''
                    SELECT * FROM projects WHERE user_id = %s ORDER BY updated_at DESC
                ''', (user_id,))
                return cursor.fetchall()
        finally:
            conn.close()
    
    def update_project(self, project_id, user_id, name, data):
        """Cập nhật dự án"""
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                cursor.execute('''
                    UPDATE projects SET name = %s, data = %s, updated_at = CURRENT_TIMESTAMP
                    WHERE id = %s AND user_id = %s
                ''', (name, data, project_id, user_id))
            conn.commit()
            return cursor.rowcount > 0
        finally:
            conn.close()
    
    def delete_project(self, project_id, user_id):
        """Xóa dự án"""
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                cursor.execute('DELETE FROM projects WHERE id = %s AND user_id = %s', (project_id, user_id))
            conn.commit()
            return cursor.rowcount > 0
        finally:
            conn.close()
    
    def get_lessons_by_class(self, class_name):
        """Lấy danh sách bài học theo lớp"""
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                cursor.execute('''
                    SELECT * FROM lessons WHERE class_name = %s ORDER BY id
                ''', (class_name,))
                return cursor.fetchall()
        finally:
            conn.close()
    
    def save_quiz_result(self, user_id, lesson_id, question_id, selected_answer, is_correct, points_earned):
        """Lưu kết quả bài quiz"""
        try:
            with self.get_connection() as conn:
                with conn.cursor() as cursor:
                    sql = """
                    INSERT INTO quiz_results (user_id, lesson_id, question_id, selected_answer, is_correct, points_earned)
                    VALUES (%s, %s, %s, %s, %s, %s)
                    """
                    cursor.execute(sql, (user_id, lesson_id, question_id, selected_answer, is_correct, points_earned))
                    conn.commit()
                    return True
        except Exception as e:
            print(f"Error saving quiz result: {e}")
            return False

    def get_all_quiz_results(self):
        """Lấy tất cả kết quả quiz cho giáo viên"""
        try:
            with self.get_connection() as conn:
                with conn.cursor() as cursor:
                    sql = """
                    SELECT 
                        qr.id,
                        u.username as student_name,
                        u.class_name,
                        l.title as lesson_title,
                        q.question_text,
                        qr.selected_answer,
                        qr.is_correct,
                        qr.points_earned,
                        qr.answered_at,
                        q.correct_answer,
                        q.explanation
                    FROM quiz_results qr
                    JOIN users u ON qr.user_id = u.id
                    JOIN lessons l ON qr.lesson_id = l.id
                    JOIN questions q ON qr.question_id = q.id
                    ORDER BY qr.answered_at DESC
                    """
                    cursor.execute(sql)
                    return cursor.fetchall()
        except Exception as e:
            print(f"Error getting all quiz results: {e}")
            return []

    def get_user_quiz_results(self, user_id):
        """Lấy kết quả quiz của một học sinh"""
        try:
            with self.get_connection() as conn:
                with conn.cursor() as cursor:
                    sql = """
                    SELECT 
                        qr.id,
                        l.title as lesson_title,
                        q.question_text,
                        qr.selected_answer,
                        qr.is_correct,
                        qr.points_earned,
                        qr.answered_at,
                        q.correct_answer,
                        q.explanation
                    FROM quiz_results qr
                    JOIN lessons l ON qr.lesson_id = l.id
                    JOIN questions q ON qr.question_id = q.id
                    WHERE qr.user_id = %s
                    ORDER BY qr.answered_at DESC
                    """
                    cursor.execute(sql, (user_id,))
                    return cursor.fetchall()
        except Exception as e:
            print(f"Error getting user quiz results: {e}")
            return []

    def get_quiz_results_by_lesson(self, lesson_id):
        """Lấy kết quả quiz theo bài học"""
        try:
            with self.get_connection() as conn:
                with conn.cursor() as cursor:
                    sql = """
                    SELECT 
                        qr.id,
                        u.username as student_name,
                        u.class_name,
                        q.question_text,
                        qr.selected_answer,
                        qr.is_correct,
                        qr.points_earned,
                        qr.answered_at,
                        q.correct_answer
                    FROM quiz_results qr
                    JOIN users u ON qr.user_id = u.id
                    JOIN questions q ON qr.question_id = q.id
                    WHERE qr.lesson_id = %s
                    ORDER BY qr.answered_at DESC
                    """
                    cursor.execute(sql, (lesson_id,))
                    return cursor.fetchall()
        except Exception as e:
            print(f"Error getting lesson quiz results: {e}")
            return []

    def get_statistics(self):
        """Lấy thống kê tổng quan"""
        try:
            with self.get_connection() as conn:
                with conn.cursor() as cursor:
                    # Đếm tổng số học sinh
                    cursor.execute("SELECT COUNT(*) FROM users WHERE role = 'student'")
                    total_students = cursor.fetchone()['COUNT(*)']
                    
                    # Đếm tổng số bài học
                    cursor.execute("SELECT COUNT(*) FROM lessons")
                    total_lessons = cursor.fetchone()['COUNT(*)']
                    
                    # Đếm tổng số câu hỏi
                    cursor.execute("SELECT COUNT(*) FROM questions")
                    total_questions = cursor.fetchone()['COUNT(*)']
                    
                    # Đếm tổng số bài quiz đã nộp
                    cursor.execute("SELECT COUNT(DISTINCT CONCAT(user_id, lesson_id)) FROM quiz_results")
                    total_quiz_results = cursor.fetchone()['COUNT(DISTINCT CONCAT(user_id, lesson_id))']
                    
                    # Đếm tổng số lần chạy code
                    cursor.execute("SELECT COUNT(*) FROM code_executions")
                    total_code_executions = cursor.fetchone()['COUNT(*)']
                    
                    return {
                        'total_students': total_students,
                        'total_lessons': total_lessons,
                        'total_questions': total_questions,
                        'total_quiz_results': total_quiz_results,
                        'total_code_executions': total_code_executions
                    }
        except Exception as e:
            print(f"Error getting statistics: {e}")
            return {
                'total_students': 0,
                'total_lessons': 0,
                'total_questions': 0,
                'total_quiz_results': 0,
                'total_code_executions': 0
            }

    def add_user_points(self, user_id, points):
        """Cộng điểm cho user"""
        try:
            with self.get_connection() as conn:
                with conn.cursor() as cursor:
                    sql = "UPDATE users SET points = points + %s WHERE id = %s"
                    cursor.execute(sql, (points, user_id))
                    conn.commit()
                    return True
        except Exception as e:
            print(f"Error adding user points: {e}")
            return False

    def save_learning_progress(self, user_id, lesson_id, completed, score, completed_at=None):
        """Lưu tiến độ học tập"""
        try:
            with self.get_connection() as conn:
                with conn.cursor() as cursor:
                    sql = """
                    INSERT INTO learning_progress (user_id, lesson_id, completed, score, completed_at)
                    VALUES (%s, %s, %s, %s, %s)
                    ON DUPLICATE KEY UPDATE
                    completed = VALUES(completed),
                    score = VALUES(score),
                    completed_at = VALUES(completed_at),
                    updated_at = CURRENT_TIMESTAMP
                    """
                    cursor.execute(sql, (user_id, lesson_id, completed, score, completed_at))
                    conn.commit()
                    return True
        except Exception as e:
            print(f"Error saving learning progress: {e}")
            return False
    
    def get_user_progress(self, user_id):
        """Lấy tiến độ học tập của người dùng"""
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                cursor.execute('''
                    SELECT lp.*, l.title, l.points as lesson_points
                    FROM learning_progress lp
                    JOIN lessons l ON lp.lesson_id = l.id
                    WHERE lp.user_id = %s
                ''', (user_id,))
                return cursor.fetchall()
        finally:
            conn.close()
    
    def log_code_execution(self, user_id, code, language='javascript', output='', error='', project_id=None):
        """Ghi log việc chạy code"""
        conn = self.get_connection()
        try:
            with conn.cursor() as cursor:
                cursor.execute('''
                    INSERT INTO code_executions (user_id, project_id, code, language, output, error)
                    VALUES (%s, %s, %s, %s, %s, %s)
                ''', (user_id, project_id, code, language, output, error))
            conn.commit()
        finally:
            conn.close() 