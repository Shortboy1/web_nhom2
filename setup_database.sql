-- Xóa database cũ nếu có
DROP DATABASE IF EXISTS programming_learning;

-- Tạo database mới
CREATE DATABASE programming_learning;
USE programming_learning;

-- Bảng users
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('student', 'teacher', 'admin') DEFAULT 'student',
    class_name VARCHAR(20),
    avatar VARCHAR(255),
    points INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Bảng projects
CREATE TABLE projects (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    name VARCHAR(100) NOT NULL,
    data JSON,
    project_type ENUM('blockly', 'text') DEFAULT 'blockly',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Bảng badges
CREATE TABLE badges (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    description TEXT,
    icon VARCHAR(10),
    points_required INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bảng user_badges
CREATE TABLE user_badges (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    badge_id VARCHAR(36) NOT NULL,
    earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (badge_id) REFERENCES badges(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_badge (user_id, badge_id)
);

-- Bảng lessons
CREATE TABLE lessons (
    id VARCHAR(36) PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    description TEXT,
    content JSON,
    class_name VARCHAR(20) NOT NULL,
    difficulty ENUM('easy', 'medium', 'hard') DEFAULT 'easy',
    points INT DEFAULT 10,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Bảng questions (câu hỏi trắc nghiệm)
CREATE TABLE questions (
    id VARCHAR(36) PRIMARY KEY,
    lesson_id VARCHAR(36) NOT NULL,
    question_text TEXT NOT NULL,
    option_a VARCHAR(255) NOT NULL,
    option_b VARCHAR(255) NOT NULL,
    option_c VARCHAR(255) NOT NULL,
    option_d VARCHAR(255) NOT NULL,
    correct_answer ENUM('A', 'B', 'C', 'D') NOT NULL,
    explanation TEXT,
    points INT DEFAULT 5,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
);

-- Bảng learning_progress
CREATE TABLE learning_progress (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    lesson_id VARCHAR(36) NOT NULL,
    completed BOOLEAN DEFAULT FALSE,
    score INT DEFAULT 0,
    completed_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_lesson (user_id, lesson_id)
);

-- Bảng quiz_results (kết quả bài trắc nghiệm)
CREATE TABLE quiz_results (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    lesson_id VARCHAR(36) NOT NULL,
    question_id VARCHAR(36) NOT NULL,
    selected_answer ENUM('A', 'B', 'C', 'D') NOT NULL,
    is_correct BOOLEAN NOT NULL,
    points_earned INT DEFAULT 0,
    answered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);

-- Bảng code_executions
CREATE TABLE code_executions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    code TEXT NOT NULL,
    language VARCHAR(20) DEFAULT 'javascript',
    output TEXT,
    error TEXT,
    project_id VARCHAR(36) NULL,
    executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL
);

-- Tạo indexes
CREATE INDEX idx_projects_user_id ON projects(user_id);
CREATE INDEX idx_lessons_class_name ON lessons(class_name);
CREATE INDEX idx_user_badges_user_id ON user_badges(user_id);
CREATE INDEX idx_learning_progress_user_id ON learning_progress(user_id);
CREATE INDEX idx_code_executions_user_id ON code_executions(user_id);
CREATE INDEX idx_questions_lesson_id ON questions(lesson_id);
CREATE INDEX idx_quiz_results_user_id ON quiz_results(user_id);
CREATE INDEX idx_quiz_results_lesson_id ON quiz_results(lesson_id);

-- Thêm dữ liệu mẫu cho badges
INSERT INTO badges (id, name, description, icon, points_required) VALUES
('badge-001', 'Người mới bắt đầu', 'Hoàn thành bài học đầu tiên', '🌟', 0),
('badge-002', 'Lập trình viên nhí', 'Hoàn thành 5 bài học', '👶', 50),
('badge-003', 'Thám hiểm code', 'Hoàn thành 10 bài học', '🔍', 100),
('badge-004', 'Bậc thầy logic', 'Hoàn thành 20 bài học', '🧠', 200),
('badge-005', 'Nhà sáng tạo', 'Tạo 5 dự án', '🎨', 150),
('badge-006', 'Người kiên trì', 'Chạy code 50 lần', '💪', 100),
('badge-007', 'Thủ lĩnh lớp', 'Đạt 500 điểm', '👑', 500),
('badge-008', 'Nhà phát minh', 'Tạo 10 dự án', '🔬', 300);

-- Thêm dữ liệu mẫu cho lessons
INSERT INTO lessons (id, title, description, class_name, difficulty, points) VALUES
-- Lớp 1
('lesson-1-1', 'Làm quen với in ra', 'Học cách sử dụng khối "in" để hiển thị thông điệp ra màn hình', '1', 'easy', 10),
('lesson-1-2', 'Số học cơ bản', 'Học cách sử dụng các phép toán cộng, trừ, nhân, chia', '1', 'easy', 15),
('lesson-1-3', 'Chuỗi ký tự', 'Học cách làm việc với văn bản và kết hợp văn bản', '1', 'easy', 20),

-- Lớp 2
('lesson-2-1', 'Vòng lặp cơ bản', 'Học cách sử dụng khối "repeat" để lặp lại hành động', '2', 'easy', 25),
('lesson-2-2', 'Điều kiện if', 'Học cách sử dụng điều kiện để kiểm tra và thực hiện hành động', '2', 'medium', 30),
('lesson-2-3', 'Biến số', 'Học cách lưu trữ và sử dụng biến số', '2', 'medium', 35),

-- Lớp 3
('lesson-3-1', 'Game đoán số', 'Tạo trò chơi đoán số đơn giản với vòng lặp và điều kiện', '3', 'medium', 40),
('lesson-3-2', 'Máy tính đơn giản', 'Tạo máy tính có thể thực hiện các phép toán cơ bản', '3', 'medium', 45),
('lesson-3-3', 'Chương trình chào hỏi', 'Tạo chương trình tương tác với người dùng', '3', 'medium', 50),

-- Lớp 4
('lesson-4-1', 'Lập trình nâng cao', 'Kết hợp nhiều khối để tạo chương trình phức tạp', '4', 'hard', 60),
('lesson-4-2', 'Xử lý dữ liệu', 'Học cách xử lý và biến đổi dữ liệu', '4', 'hard', 65),
('lesson-4-3', 'Thuật toán sắp xếp', 'Học thuật toán sắp xếp đơn giản', '4', 'hard', 70),

-- Lớp 5
('lesson-5-1', 'Dự án game hoàn chỉnh', 'Tạo trò chơi hoàn chỉnh với nhiều tính năng', '5', 'hard', 80),
('lesson-5-2', 'Ứng dụng quản lý', 'Tạo ứng dụng quản lý thông tin đơn giản', '5', 'hard', 85),
('lesson-5-3', 'Dự án sáng tạo', 'Tự do sáng tạo dự án theo ý thích', '5', 'hard', 100);

-- Thêm dữ liệu mẫu cho questions (3 câu hỏi cho mỗi bài học)
INSERT INTO questions (id, lesson_id, question_text, option_a, option_b, option_c, option_d, correct_answer, explanation, points) VALUES
-- Lớp 1 - Bài 1
('q-1-1-1', 'lesson-1-1', 'Khối nào dùng để in ra màn hình?', 'text_print', 'math_number', 'controls_if', 'variables_set', 'A', 'Khối text_print được dùng để in ra màn hình', 5),
('q-1-1-2', 'lesson-1-1', 'Để in ra "Hello World", ta cần làm gì?', 'Kéo khối text_print và nhập "Hello World"', 'Kéo khối math_number', 'Kéo khối controls_if', 'Kéo khối variables_set', 'A', 'Sử dụng khối text_print và nhập nội dung muốn in', 5),
('q-1-1-3', 'lesson-1-1', 'Kết quả của text_print("Xin chào") là gì?', 'Không có gì', 'Xin chào', 'Lỗi', 'Undefined', 'B', 'text_print sẽ in ra nội dung trong dấu ngoặc kép', 5),

-- Lớp 1 - Bài 2
('q-1-2-1', 'lesson-1-2', 'Phép toán cộng trong Blockly là khối nào?', 'math_arithmetic', 'math_number', 'text_print', 'controls_if', 'A', 'Khối math_arithmetic cho phép thực hiện các phép toán', 5),
('q-1-2-2', 'lesson-1-2', 'Để tính 5 + 3, ta cần làm gì?', 'Kéo khối math_arithmetic, chọn +, nhập 5 và 3', 'Kéo khối text_print', 'Kéo khối controls_if', 'Kéo khối variables_set', 'A', 'Sử dụng khối math_arithmetic với phép toán +', 5),
('q-1-2-3', 'lesson-1-2', 'Kết quả của 10 - 4 là gì?', '6', '14', '4', '10', 'A', 'Phép trừ 10 - 4 = 6', 5),

-- Lớp 1 - Bài 3
('q-1-3-1', 'lesson-1-3', 'Để kết hợp hai chuỗi, ta dùng khối nào?', 'text_join', 'text_print', 'math_number', 'variables_set', 'A', 'Khối text_join dùng để kết hợp các chuỗi', 5),
('q-1-3-2', 'lesson-1-3', 'Kết quả của "Hello" + " " + "World" là gì?', 'HelloWorld', 'Hello World', 'Hello World ', 'Lỗi', 'B', 'Kết hợp chuỗi sẽ tạo ra "Hello World"', 5),
('q-1-3-3', 'lesson-1-3', 'Để tạo chuỗi "Tôi tên là Nam", ta cần làm gì?', 'Sử dụng khối text_join', 'Sử dụng khối text_print', 'Sử dụng khối math_number', 'Sử dụng khối variables_set', 'A', 'Sử dụng khối text_join để kết hợp các phần của chuỗi', 5),

-- Lớp 2 - Bài 1
('q-2-1-1', 'lesson-2-1', 'Khối nào dùng để lặp lại hành động?', 'controls_repeat_ext', 'controls_if', 'text_print', 'math_number', 'A', 'Khối controls_repeat_ext dùng để lặp lại hành động', 5),
('q-2-1-2', 'lesson-2-1', 'Để in ra "Hello" 3 lần, ta cần làm gì?', 'Sử dụng khối controls_repeat_ext với số lần lặp là 3', 'Sử dụng khối text_print 3 lần', 'Sử dụng khối controls_if', 'Sử dụng khối variables_set', 'A', 'Sử dụng khối controls_repeat_ext để lặp 3 lần', 5),
('q-2-1-3', 'lesson-2-1', 'Kết quả của lặp 2 lần text_print("Hi") là gì?', 'Hi', 'HiHi', 'Hi Hi', 'Lỗi', 'C', 'Sẽ in ra "Hi" hai lần trên hai dòng khác nhau', 5),

-- Lớp 2 - Bài 2
('q-2-2-1', 'lesson-2-2', 'Khối nào dùng để kiểm tra điều kiện?', 'controls_if', 'controls_repeat_ext', 'text_print', 'math_number', 'A', 'Khối controls_if dùng để kiểm tra điều kiện', 5),
('q-2-2-2', 'lesson-2-2', 'Để kiểm tra xem số có lớn hơn 10 không, ta cần làm gì?', 'Sử dụng khối logic_compare với >', 'Sử dụng khối text_print', 'Sử dụng khối math_number', 'Sử dụng khối variables_set', 'A', 'Sử dụng khối logic_compare để so sánh', 5),
('q-2-2-3', 'lesson-2-2', 'Khi điều kiện đúng, chương trình sẽ làm gì?', 'Thực hiện khối lệnh trong if', 'Bỏ qua khối lệnh', 'Dừng chương trình', 'In ra lỗi', 'A', 'Khi điều kiện đúng, chương trình sẽ thực hiện khối lệnh trong if', 5),

-- Lớp 2 - Bài 3
('q-2-3-1', 'lesson-2-3', 'Khối nào dùng để tạo biến?', 'variables_set', 'variables_get', 'text_print', 'math_number', 'A', 'Khối variables_set dùng để tạo và gán giá trị cho biến', 5),
('q-2-3-2', 'lesson-2-3', 'Để lưu số 5 vào biến tên "score", ta cần làm gì?', 'Sử dụng khối variables_set với tên "score" và giá trị 5', 'Sử dụng khối text_print', 'Sử dụng khối math_number', 'Sử dụng khối controls_if', 'A', 'Sử dụng khối variables_set để tạo biến', 5),
('q-2-3-3', 'lesson-2-3', 'Để lấy giá trị của biến, ta dùng khối nào?', 'variables_get', 'variables_set', 'text_print', 'math_number', 'A', 'Khối variables_get dùng để lấy giá trị của biến', 5),

-- Lớp 3 - Bài 1
('q-3-1-1', 'lesson-3-1', 'Để tạo game đoán số, ta cần kết hợp những khối nào?', 'variables_set, controls_if, logic_compare', 'text_print, math_number', 'controls_repeat_ext', 'variables_get', 'A', 'Cần biến để lưu số, điều kiện để kiểm tra, và so sánh', 5),
('q-3-1-2', 'lesson-3-1', 'Trong game đoán số, nếu người chơi đoán đúng thì làm gì?', 'In ra "Chúc mừng!"', 'In ra "Thử lại!"', 'Dừng chương trình', 'Tăng điểm', 'A', 'Khi đoán đúng, in ra thông báo chúc mừng', 5),
('q-3-1-3', 'lesson-3-1', 'Để tạo số ngẫu nhiên, ta cần làm gì?', 'Sử dụng khối math_random_int', 'Sử dụng khối text_print', 'Sử dụng khối variables_set', 'Sử dụng khối controls_if', 'A', 'Khối math_random_int tạo số ngẫu nhiên', 5),

-- Lớp 3 - Bài 2
('q-3-2-1', 'lesson-3-2', 'Để tạo máy tính, ta cần những khối nào?', 'variables_set, math_arithmetic, controls_if', 'text_print, math_number', 'controls_repeat_ext', 'variables_get', 'A', 'Cần biến, phép toán và điều kiện để tạo máy tính', 5),
('q-3-2-2', 'lesson-3-2', 'Khi người dùng nhập phép toán +, máy tính sẽ làm gì?', 'Thực hiện phép cộng', 'Thực hiện phép trừ', 'Thực hiện phép nhân', 'Thực hiện phép chia', 'A', 'Khi chọn +, máy tính sẽ thực hiện phép cộng', 5),
('q-3-2-3', 'lesson-3-2', 'Để hiển thị kết quả phép tính, ta dùng khối nào?', 'text_print', 'variables_set', 'math_arithmetic', 'controls_if', 'A', 'Sử dụng khối text_print để hiển thị kết quả', 5),

-- Lớp 3 - Bài 3
('q-3-3-1', 'lesson-3-3', 'Để tạo chương trình chào hỏi, ta cần làm gì?', 'Kết hợp text_print và variables_get', 'Chỉ dùng text_print', 'Chỉ dùng variables_set', 'Chỉ dùng controls_if', 'A', 'Cần in ra lời chào và lấy tên người dùng', 5),
('q-3-3-2', 'lesson-3-3', 'Khi người dùng nhập tên "Nam", chương trình sẽ in ra gì?', 'Xin chào Nam!', 'Xin chào!", 'Nam', 'Lỗi', 'A', 'Sẽ kết hợp "Xin chào" với tên người dùng', 5),
('q-3-3-3', 'lesson-3-3', 'Để lấy tên người dùng, ta cần làm gì?', 'Sử dụng khối text_prompt_ext', 'Sử dụng khối text_print', 'Sử dụng khối variables_set', 'Sử dụng khối controls_if', 'A', 'Khối text_prompt_ext dùng để nhập dữ liệu từ người dùng', 5),

-- Lớp 4 - Bài 1
('q-4-1-1', 'lesson-4-1', 'Để tạo chương trình phức tạp, ta cần làm gì?', 'Kết hợp nhiều khối logic', 'Chỉ dùng một khối', 'Chỉ dùng text_print', 'Chỉ dùng math_number', 'A', 'Cần kết hợp nhiều khối để tạo logic phức tạp', 5),
('q-4-1-2', 'lesson-4-1', 'Khi tạo chương trình phức tạp, điều quan trọng nhất là gì?', 'Logic rõ ràng và dễ hiểu', 'Càng nhiều khối càng tốt', 'Chỉ dùng một loại khối', 'Không cần kiểm tra lỗi', 'A', 'Logic phải rõ ràng và dễ hiểu', 5),
('q-4-1-3', 'lesson-4-1', 'Để debug chương trình phức tạp, ta nên làm gì?', 'Thêm text_print để kiểm tra từng bước', 'Bỏ qua lỗi', 'Chạy lại toàn bộ', 'Xóa tất cả khối', 'A', 'Thêm text_print để kiểm tra từng bước thực hiện', 5),

-- Lớp 4 - Bài 2
('q-4-2-1', 'lesson-4-2', 'Để xử lý dữ liệu, ta cần những khối nào?', 'variables_set, math_arithmetic, controls_if', 'text_print, math_number', 'controls_repeat_ext', 'variables_get', 'A', 'Cần biến, phép toán và điều kiện để xử lý dữ liệu', 5),
('q-4-2-2', 'lesson-4-2', 'Khi xử lý danh sách số, ta thường dùng khối nào?', 'controls_repeat_ext', 'text_print', 'variables_set', 'controls_if', 'A', 'Sử dụng vòng lặp để xử lý từng phần tử', 5),
('q-4-2-3', 'lesson-4-2', 'Để tìm số lớn nhất trong danh sách, ta cần làm gì?', 'So sánh từng số với biến max', 'Chỉ in ra số đầu tiên', 'Chỉ in ra số cuối cùng', 'Không cần làm gì', 'A', 'Cần so sánh từng số với biến max để tìm số lớn nhất', 5),

-- Lớp 4 - Bài 3
('q-4-3-1', 'lesson-4-3', 'Thuật toán sắp xếp bubble sort hoạt động như thế nào?', 'So sánh và đổi chỗ hai số liền kề', 'Chỉ so sánh số đầu và cuối', 'Chỉ đổi chỗ số đầu và cuối', 'Không cần so sánh', 'A', 'Bubble sort so sánh và đổi chỗ hai số liền kề', 5),
('q-4-3-2', 'lesson-4-3', 'Để sắp xếp danh sách tăng dần, ta cần làm gì?', 'Sử dụng vòng lặp và điều kiện so sánh', 'Chỉ in ra danh sách', 'Chỉ đổi chỗ số đầu và cuối', 'Không cần làm gì', 'A', 'Cần vòng lặp và điều kiện để so sánh và đổi chỗ', 5),
('q-4-3-3', 'lesson-4-3', 'Sau khi sắp xếp [3,1,4,2], kết quả là gì?', '[1,2,3,4]', '[3,1,4,2]', '[4,3,2,1]', '[2,1,3,4]', 'A', 'Sắp xếp tăng dần sẽ cho kết quả [1,2,3,4]', 5),

-- Lớp 5 - Bài 1
('q-5-1-1', 'lesson-5-1', 'Để tạo game hoàn chỉnh, ta cần những tính năng nào?', 'Menu, gameplay, scoring, game over', 'Chỉ có gameplay', 'Chỉ có menu', 'Chỉ có scoring', 'A', 'Game hoàn chỉnh cần menu, gameplay, scoring và game over', 5),
('q-5-1-2', 'lesson-5-1', 'Trong game, để tính điểm, ta cần làm gì?', 'Sử dụng biến để lưu điểm', 'Chỉ in ra điểm', 'Không cần tính điểm', 'Chỉ dùng text_print', 'A', 'Cần biến để lưu và cập nhật điểm', 5),
('q-5-1-3', 'lesson-5-1', 'Khi game kết thúc, ta cần làm gì?', 'Hiển thị điểm cuối và hỏi chơi lại', 'Chỉ dừng chương trình', 'Chỉ hiển thị điểm', 'Không cần làm gì', 'A', 'Cần hiển thị điểm cuối và hỏi người chơi có muốn chơi lại không', 5),

-- Lớp 5 - Bài 2
('q-5-2-1', 'lesson-5-2', 'Để tạo ứng dụng quản lý, ta cần những chức năng nào?', 'Thêm, sửa, xóa, tìm kiếm', 'Chỉ thêm dữ liệu', 'Chỉ xem dữ liệu', 'Chỉ xóa dữ liệu', 'A', 'Ứng dụng quản lý cần đầy đủ CRUD (Create, Read, Update, Delete)', 5),
('q-5-2-2', 'lesson-5-2', 'Để lưu danh sách học sinh, ta cần làm gì?', 'Sử dụng mảng hoặc danh sách', 'Chỉ dùng một biến', 'Chỉ dùng text_print', 'Không cần lưu trữ', 'A', 'Cần sử dụng mảng hoặc danh sách để lưu nhiều học sinh', 5),
('q-5-2-3', 'lesson-5-2', 'Để tìm kiếm học sinh theo tên, ta cần làm gì?', 'So sánh tên với từng học sinh trong danh sách', 'Chỉ in ra tên đầu tiên', 'Chỉ in ra tên cuối cùng', 'Không cần tìm kiếm', 'A', 'Cần so sánh tên với từng học sinh trong danh sách', 5),

-- Lớp 5 - Bài 3
('q-5-3-1', 'lesson-5-3', 'Để sáng tạo dự án, điều quan trọng nhất là gì?', 'Ý tưởng độc đáo và khả thi', 'Chỉ dùng nhiều khối', 'Chỉ dùng một loại khối', 'Không cần ý tưởng', 'A', 'Cần ý tưởng độc đáo và khả thi để tạo dự án tốt', 5),
('q-5-3-2', 'lesson-5-3', 'Khi tạo dự án sáng tạo, ta nên làm gì?', 'Lập kế hoạch trước khi code', 'Code ngay lập tức', 'Chỉ dùng text_print', 'Không cần kế hoạch', 'A', 'Nên lập kế hoạch trước khi bắt đầu code', 5),
('q-5-3-3', 'lesson-5-3', 'Để dự án sáng tạo thành công, ta cần làm gì?', 'Test và debug kỹ lưỡng', 'Chỉ chạy một lần', 'Không cần test', 'Chỉ dùng một khối', 'A', 'Cần test và debug kỹ lưỡng để đảm bảo dự án hoạt động tốt', 5);

-- Thêm tài khoản giáo viên mẫu
INSERT INTO users (id, username, password, role, class_name, points) VALUES
('teacher-001', 'teacher1', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.sUuKGi', 'teacher', 'all', 0),
('teacher-002', 'teacher2', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.sUuKGi', 'teacher', 'all', 0);

-- Hiển thị thông báo hoàn thành
SELECT 'Database setup completed successfully!' as status;
