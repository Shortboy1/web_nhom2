let workspace = null;
let currentUser = null;
let currentQuiz = null;
let currentQuestionIndex = 0;

// Biến toàn cục cho quiz
let quizAnswers = [];
let quizStartTime = null;

// API Base URL
const API_BASE = 'http://localhost:5000/api';

// Khởi tạo Blockly sau khi đăng nhập thành công
function initBlockly() {
  workspace = Blockly.inject('blocklyDiv', {
    toolbox: document.getElementById('toolbox'),
    grid: {
      spacing: 20,
      length: 3,
      colour: '#ccc',
      snap: true
    },
    trashcan: true,
    scrollbars: true,
    sounds: true 
  });

  // Ghi đè block text_print để in ra giao diện thay vì console
  Blockly.JavaScript['text_print'] = function (block) {
    const msg = Blockly.JavaScript.valueToCode(block, 'TEXT', Blockly.JavaScript.ORDER_NONE) || "''";
    return `printToScreen(${msg});\n`;
  };

  // Thêm event listener để tự động cập nhật code khi workspace thay đổi
  workspace.addChangeListener(function() {
    if (document.getElementById('codeOutput').textContent) {
      showCode();
    }
  });
}

// In kết quả ra vùng hiển thị
function printToScreen(text) {
  const outputDiv = document.getElementById('runOutput');
  const newLine = document.createElement('div');
  newLine.textContent = text;
  outputDiv.appendChild(newLine);
  outputDiv.scrollTop = outputDiv.scrollHeight;
}

function clearRunOutput() {
  document.getElementById('runOutput').textContent = '';
}

function showCode() {
  if (!workspace) return;
  const code = Blockly.JavaScript.workspaceToCode(workspace);
  document.getElementById('codeOutput').textContent = code;
}

async function runCode() {
  if (!workspace) {
    showMessage('⚠️ Vui lòng đăng nhập trước!', 'error');
    return;
  }
  
  const code = Blockly.JavaScript.workspaceToCode(workspace);
  if (!code.trim()) {
    showMessage('⚠️ Vui lòng tạo chương trình trước khi chạy!', 'error');
    return;
  }
  
  clearRunOutput();
  
  try {
    const response = await fetch(`${API_BASE}/run-code`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        code: code,
        language: 'javascript'
      }),
      credentials: 'include'
    });

    const result = await response.json();
    
    if (result.error) {
      printToScreen(`❌ Lỗi: ${result.error}`);
    } else {
      printToScreen(`✅ Kết quả: ${result.output}`);
    }
  } catch (error) {
    printToScreen(`❌ Lỗi kết nối: ${error.message}`);
  }
}

// Hiển thị thông báo
function showMessage(message, type = 'success') {
  // Xóa thông báo cũ nếu có
  const existingMessage = document.querySelector('.message');
  if (existingMessage) {
    existingMessage.remove();
  }

  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${type}`;
  messageDiv.textContent = message;
  
  // Thêm vào đầu container
  const container = document.querySelector('.container');
  container.insertBefore(messageDiv, container.firstChild);
  
  // Tự động xóa sau 5 giây
  setTimeout(() => {
    if (messageDiv.parentNode) {
      messageDiv.remove();
    }
  }, 5000);
}

// Toggle class field visibility
function toggleClassField() {
  const role = document.getElementById('regRole').value;
  const classField = document.getElementById('classField');
  
  if (role === 'teacher') {
    classField.style.display = 'none';
  } else {
    classField.style.display = 'block';
  }
}

// Xử lý đăng ký
async function register() {
  const username = document.getElementById('regUsername').value.trim();
  const password = document.getElementById('regPassword').value;
  const role = document.getElementById('regRole').value;
  const className = role === 'student' ? document.getElementById('regClass').value : null;
  const avatar = document.getElementById('regAvatar').value.trim();

  if (!username || !password) {
    showMessage("⚠️ Vui lòng nhập đủ thông tin!", 'error');
    return;
  }

  if (role === 'student' && !className) {
    showMessage("⚠️ Học sinh phải chọn lớp!", 'error');
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: username,
        password: password,
        role: role,
        className: className,
        avatar: avatar
      }),
      credentials: 'include'
    });

    const result = await response.json();
    
    if (response.ok) {
      showMessage("✅ Đăng ký thành công! Hãy đăng nhập.", 'success');
      showTab('loginSection');
      // Clear form
      document.getElementById('regUsername').value = '';
      document.getElementById('regPassword').value = '';
      document.getElementById('regAvatar').value = '';
    } else {
      showMessage(`❌ Lỗi: ${result.error}`, 'error');
    }
  } catch (error) {
    showMessage(`❌ Lỗi kết nối: ${error.message}`, 'error');
  }
}

// Xử lý đăng nhập
async function login() {
  const username = document.getElementById('loginUsername').value.trim();
  const password = document.getElementById('loginPassword').value;
  const role = document.getElementById('loginRole').value;

  if (!username || !password) {
    showMessage("⚠️ Vui lòng nhập đủ tên đăng nhập và mật khẩu!", 'error');
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: username,
        password: password,
        role: role
      }),
      credentials: 'include'
    });

    const result = await response.json();
    
    if (response.ok) {
      currentUser = result.user;
      showUserInfo(currentUser);
      showMainUI(currentUser);
      initBlockly();
      loadUserBadges();
      showMessage("🎉 Đăng nhập thành công!", 'success');
    } else {
      showMessage(`❌ Lỗi: ${result.error}`, 'error');
    }
  } catch (error) {
    showMessage(`❌ Lỗi kết nối: ${error.message}`, 'error');
  }
}

async function logout() {
  try {
    await fetch(`${API_BASE}/logout`, {
      method: 'POST',
      credentials: 'include'
    });
  } catch (error) {
    console.error('Logout error:', error);
  }
  
  currentUser = null;
  location.reload();
}

function showMainUI(user) {
  document.getElementById('loginSection').classList.add('hidden');
  document.getElementById('registerSection').classList.add('hidden');
  document.getElementById('mainSection').classList.remove('hidden');

  // Load tabs based on user role
  loadTabsForUser(user);
  
  if (user.role === 'student') {
    loadLessonsForClass(user.className);
  } else if (user.role === 'teacher') {
    loadTeacherDashboard();
  }
}

function loadTabsForUser(user) {
  const mainTabs = document.getElementById('mainTabs');
  mainTabs.innerHTML = '';

  if (user.role === 'student') {
    // Student tabs
    mainTabs.innerHTML = `
      <button class="tab-btn active" onclick="showContentTab('programming')">🧩 Lập trình</button>
      <button class="tab-btn" onclick="showContentTab('lessons')">📚 Bài học</button>
      <button class="tab-btn" onclick="showContentTab('quiz')">📝 Trắc nghiệm</button>
      <button class="tab-btn" onclick="showContentTab('projects')">💾 Dự án</button>
    `;
  } else if (user.role === 'teacher') {
    // Teacher tabs
    mainTabs.innerHTML = `
      <button class="tab-btn active" onclick="showContentTab('teacherDashboard')">📊 Bảng điều khiển</button>
      <button class="tab-btn" onclick="showContentTab('studentsManagement')">👥 Quản lý học sinh</button>
      <button class="tab-btn" onclick="showContentTab('questionsManagement')">❓ Quản lý câu hỏi</button>
      <button class="tab-btn" onclick="showContentTab('resultsAnalysis')">📈 Phân tích kết quả</button>
    `;
  }
}

function showUserInfo(user) {
  const roleName = user.role === 'teacher' ? 'Giáo viên' : 'Học sinh';
  const infoHTML = `
    <div style="text-align: center; margin-bottom: 20px;">
      <div style="font-size: 2em; margin-bottom: 10px;">${user.role === 'teacher' ? '👨‍🏫' : '👤'}</div>
      <strong style="font-size: 1.2em;">${user.username}</strong><br/>
      <span style="opacity: 0.8;">${roleName}</span>
    </div>
    <div style="margin-bottom: 15px;">
      ${user.className ? `<div>🏫 Lớp: ${user.className}</div>` : ''}
      <div>🏆 Điểm: ${user.points || 0}</div>
    </div>
    ${user.avatar ? `<div style="text-align: center; margin: 15px 0;">
      <img src="${user.avatar}" style="width:80px; height:80px; border-radius:50%; object-fit:cover; border:3px solid rgba(255,255,255,0.3);">
    </div>` : ''}
    <button onclick="logout()" class="btn btn-danger" style="width: 100%;">🚪 Đăng xuất</button>
  `;
  document.getElementById('userInfo').innerHTML = infoHTML;
}

async function loadLessonsForClass(className) {
  try {
    const response = await fetch(`${API_BASE}/lessons?class=${className}`, {
      credentials: 'include'
    });
    const lessons = await response.json();
    
    const lessonDiv = document.getElementById('lessonSection');
    lessonDiv.innerHTML = `<h3 class="class-title">📚 Bài học cho lớp ${className}</h3>`;
    
    if (lessons.length === 0) {
      lessonDiv.innerHTML += `
        <div class="lesson-card">
          <h4>🎉 Chào mừng đến với lớp ${className}!</h4>
          <p>Hiện tại chưa có bài học nào cho lớp này. Hãy thử lập trình trong tab "🧩 Lập trình" nhé!</p>
        </div>
      `;
      return;
    }
    
    lessons.forEach((lesson, index) => {
      const lessonCard = document.createElement('div');
      lessonCard.className = 'lesson-card';
      lessonCard.innerHTML = `
        <h4>${lesson.title}</h4>
        <p>${lesson.description}</p>
        <p><strong>Độ khó:</strong> ${lesson.difficulty} | <strong>Điểm:</strong> ${lesson.points}</p>
        <button onclick="startLesson('${lesson.id}')" class="lesson-btn">🎯 Bắt đầu học</button>
        <button onclick="startQuiz('${lesson.id}')" class="lesson-btn" style="margin-left: 10px;">📝 Làm trắc nghiệm</button>
      `;
      lessonDiv.appendChild(lessonCard);
    });
  } catch (error) {
    console.error('Error loading lessons:', error);
    const lessonDiv = document.getElementById('lessonSection');
    lessonDiv.innerHTML = `
      <h3 class="class-title">📚 Bài học cho lớp ${className}</h3>
      <div class="lesson-card">
        <h4>⚠️ Không thể tải bài học</h4>
        <p>Có lỗi xảy ra khi tải bài học. Hãy thử lại sau!</p>
      </div>
    `;
  }
}

// Teacher Dashboard Functions
async function loadTeacherDashboard() {
    try {
        const response = await fetch(`${API_BASE}/statistics`, {
            credentials: 'include'
        });
        
        if (response.ok) {
            const stats = await response.json();
            showTeacherDashboard(stats);
        } else {
            showMessage('Không thể tải thống kê!', 'error');
        }
    } catch (error) {
        console.error('Error loading dashboard:', error);
        showMessage('Lỗi khi tải dashboard!', 'error');
    }
}

function showTeacherDashboard(stats) {
    const mainContent = document.querySelector('.main-content');
    mainContent.innerHTML = `
        <div class="teacher-dashboard">
            <div class="dashboard-header">
                <h2>👨‍🏫 Bảng điều khiển giáo viên</h2>
                <p>Quản lý học sinh và bài học</p>
            </div>
            
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-icon">👥</div>
                    <div class="stat-value">${stats.total_students}</div>
                    <div class="stat-label">Tổng học sinh</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">📚</div>
                    <div class="stat-value">${stats.total_lessons}</div>
                    <div class="stat-label">Tổng bài học</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">❓</div>
                    <div class="stat-value">${stats.total_questions}</div>
                    <div class="stat-label">Tổng câu hỏi</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">📊</div>
                    <div class="stat-value">${stats.total_quiz_results}</div>
                    <div class="stat-label">Bài làm đã nộp</div>
                </div>
            </div>
            
            <div class="teacher-tabs">
                <div class="teacher-tab active" onclick="showTeacherTab('students')">👥 Quản lý học sinh</div>
                <div class="teacher-tab" onclick="showTeacherTab('questions')">❓ Quản lý câu hỏi</div>
                <div class="teacher-tab" onclick="showTeacherTab('results')">📊 Kết quả bài làm</div>
            </div>
            
            <div id="teacherContent">
                <!-- Nội dung sẽ được load ở đây -->
            </div>
        </div>
    `;
    
    // Load tab mặc định
    showTeacherTab('students');
}

function showTeacherTab(tabName) {
    // Cập nhật active tab
    document.querySelectorAll('.teacher-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Load nội dung tương ứng
    switch(tabName) {
        case 'students':
            loadStudentsManagement();
            break;
        case 'questions':
            loadQuestionsManagement();
            break;
        case 'results':
            loadResultsAnalysis();
            break;
    }
}

async function loadStudentsManagement() {
    try {
        const response = await fetch(`${API_BASE}/students`, {
            credentials: 'include'
        });
        
        if (response.ok) {
            const students = await response.json();
            showStudentsManagement(students);
        } else {
            showMessage('Không thể tải danh sách học sinh!', 'error');
        }
    } catch (error) {
        console.error('Error loading students:', error);
        showMessage('Lỗi khi tải danh sách học sinh!', 'error');
    }
}

function showStudentsManagement(students) {
    const teacherContent = document.getElementById('teacherContent');
    teacherContent.innerHTML = `
        <div class="students-section">
            <h3>👥 Quản lý học sinh</h3>
            
            <div class="filter-section">
                <select id="classFilter" onchange="filterStudents()">
                    <option value="">Tất cả lớp</option>
                    <option value="1">Lớp 1</option>
                    <option value="2">Lớp 2</option>
                    <option value="3">Lớp 3</option>
                    <option value="4">Lớp 4</option>
                    <option value="5">Lớp 5</option>
                </select>
                <input type="text" id="searchStudent" placeholder="Tìm kiếm học sinh..." onkeyup="filterStudents()">
            </div>
            
            <div class="students-list" id="studentsList">
                ${students.map(student => `
                    <div class="student-card" data-class="${student.class_name}" data-name="${student.username.toLowerCase()}">
                        <div class="student-info">
                            <div>
                                <div class="student-name">${student.username}</div>
                                <div class="student-class">Lớp ${student.class_name}</div>
                            </div>
                            <div class="student-points">${student.points} điểm</div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function filterStudents() {
    const classFilter = document.getElementById('classFilter').value;
    const searchTerm = document.getElementById('searchStudent').value.toLowerCase();
    const students = document.querySelectorAll('.student-card');
    
    students.forEach(student => {
        const studentClass = student.dataset.class;
        const studentName = student.dataset.name;
        
        const classMatch = !classFilter || studentClass === classFilter;
        const nameMatch = !searchTerm || studentName.includes(searchTerm);
        
        student.style.display = classMatch && nameMatch ? 'block' : 'none';
    });
}

async function loadQuestionsManagement() {
    try {
        const response = await fetch(`${API_BASE}/questions`, {
            credentials: 'include'
        });
        
        if (response.ok) {
            const questions = await response.json();
            showQuestionsManagement(questions);
        } else {
            showMessage('Không thể tải danh sách câu hỏi!', 'error');
        }
    } catch (error) {
        console.error('Error loading questions:', error);
        showMessage('Lỗi khi tải danh sách câu hỏi!', 'error');
    }
}

function showQuestionsManagement(questions) {
    const teacherContent = document.getElementById('teacherContent');
    teacherContent.innerHTML = `
        <div class="questions-section">
            <h3>❓ Quản lý câu hỏi</h3>
            
            <div class="actions-section">
                <button class="btn btn-primary" onclick="showAddQuestionForm()">
                    ➕ Thêm câu hỏi mới
                </button>
                <select id="lessonFilter" onchange="filterQuestions()">
                    <option value="">Tất cả bài học</option>
                    <option value="lesson-1-1">Lớp 1 - Bài 1</option>
                    <option value="lesson-1-2">Lớp 1 - Bài 2</option>
                    <option value="lesson-1-3">Lớp 1 - Bài 3</option>
                    <option value="lesson-2-1">Lớp 2 - Bài 1</option>
                    <option value="lesson-2-2">Lớp 2 - Bài 2</option>
                    <option value="lesson-2-3">Lớp 2 - Bài 3</option>
                    <option value="lesson-3-1">Lớp 3 - Bài 1</option>
                    <option value="lesson-3-2">Lớp 3 - Bài 2</option>
                    <option value="lesson-3-3">Lớp 3 - Bài 3</option>
                    <option value="lesson-4-1">Lớp 4 - Bài 1</option>
                    <option value="lesson-4-2">Lớp 4 - Bài 2</option>
                    <option value="lesson-4-3">Lớp 4 - Bài 3</option>
                    <option value="lesson-5-1">Lớp 5 - Bài 1</option>
                    <option value="lesson-5-2">Lớp 5 - Bài 2</option>
                    <option value="lesson-5-3">Lớp 5 - Bài 3</option>
                </select>
            </div>
            
            <div class="questions-list" id="questionsList">
                ${questions.map(question => `
                    <div class="question-card" data-lesson="${question.lesson_id}">
                        <h4>${question.question_text}</h4>
                        <p><strong>A:</strong> ${question.option_a}</p>
                        <p><strong>B:</strong> ${question.option_b}</p>
                        <p><strong>C:</strong> ${question.option_c}</p>
                        <p><strong>D:</strong> ${question.option_d}</p>
                        <p><strong>Đáp án đúng:</strong> ${question.correct_answer}</p>
                        <p><strong>Điểm:</strong> ${question.points}</p>
                        ${question.explanation ? `<p><strong>Giải thích:</strong> ${question.explanation}</p>` : ''}
                        
                        <div class="question-actions">
                            <button class="btn btn-secondary" onclick="editQuestion('${question.id}')">
                                ✏️ Sửa
                            </button>
                            <button class="btn btn-danger" onclick="deleteQuestion('${question.id}')">
                                🗑️ Xóa
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function filterQuestions() {
    const lessonFilter = document.getElementById('lessonFilter').value;
    const questions = document.querySelectorAll('.question-card');
    
    questions.forEach(question => {
        const questionLesson = question.dataset.lesson;
        const shouldShow = !lessonFilter || questionLesson === lessonFilter;
        question.style.display = shouldShow ? 'block' : 'none';
    });
}

function showAddQuestionForm() {
    const teacherContent = document.getElementById('teacherContent');
    teacherContent.innerHTML = `
        <div class="questions-section">
            <h3>➕ Thêm câu hỏi mới</h3>
            
            <form id="addQuestionForm" onsubmit="submitNewQuestion(event)">
                <div class="form-group">
                    <label>Chọn bài học:</label>
                    <select name="lesson_id" required>
                        <option value="">Chọn bài học...</option>
                        <option value="lesson-1-1">Lớp 1 - Bài 1: Làm quen với in ra</option>
                        <option value="lesson-1-2">Lớp 1 - Bài 2: Số học cơ bản</option>
                        <option value="lesson-1-3">Lớp 1 - Bài 3: Chuỗi ký tự</option>
                        <option value="lesson-2-1">Lớp 2 - Bài 1: Vòng lặp cơ bản</option>
                        <option value="lesson-2-2">Lớp 2 - Bài 2: Điều kiện if</option>
                        <option value="lesson-2-3">Lớp 2 - Bài 3: Biến số</option>
                        <option value="lesson-3-1">Lớp 3 - Bài 1: Game đoán số</option>
                        <option value="lesson-3-2">Lớp 3 - Bài 2: Máy tính đơn giản</option>
                        <option value="lesson-3-3">Lớp 3 - Bài 3: Chương trình chào hỏi</option>
                        <option value="lesson-4-1">Lớp 4 - Bài 1: Lập trình nâng cao</option>
                        <option value="lesson-4-2">Lớp 4 - Bài 2: Xử lý dữ liệu</option>
                        <option value="lesson-4-3">Lớp 4 - Bài 3: Thuật toán sắp xếp</option>
                        <option value="lesson-5-1">Lớp 5 - Bài 1: Dự án game hoàn chỉnh</option>
                        <option value="lesson-5-2">Lớp 5 - Bài 2: Ứng dụng quản lý</option>
                        <option value="lesson-5-3">Lớp 5 - Bài 3: Dự án sáng tạo</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label>Câu hỏi:</label>
                    <textarea name="question_text" required placeholder="Nhập câu hỏi..."></textarea>
                </div>
                
                <div class="form-group">
                    <label>Đáp án A:</label>
                    <input type="text" name="option_a" required>
                </div>
                
                <div class="form-group">
                    <label>Đáp án B:</label>
                    <input type="text" name="option_b" required>
                </div>
                
                <div class="form-group">
                    <label>Đáp án C:</label>
                    <input type="text" name="option_c" required>
                </div>
                
                <div class="form-group">
                    <label>Đáp án D:</label>
                    <input type="text" name="option_d" required>
                </div>
                
                <div class="form-group">
                    <label>Đáp án đúng:</label>
                    <select name="correct_answer" required>
                        <option value="">Chọn đáp án đúng...</option>
                        <option value="A">A</option>
                        <option value="B">B</option>
                        <option value="C">C</option>
                        <option value="D">D</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label>Giải thích (tùy chọn):</label>
                    <textarea name="explanation" placeholder="Giải thích đáp án..."></textarea>
                </div>
                
                <div class="form-group">
                    <label>Điểm:</label>
                    <input type="number" name="points" value="1" min="1" max="10" required>
                </div>
                
                <div class="form-actions">
                    <button type="submit" class="btn btn-primary">➕ Thêm câu hỏi</button>
                    <button type="button" class="btn btn-secondary" onclick="loadQuestionsManagement()">❌ Hủy</button>
                </div>
            </form>
        </div>
    `;
}

async function submitNewQuestion(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const questionData = {
        lesson_id: formData.get('lesson_id'),
        question_text: formData.get('question_text'),
        option_a: formData.get('option_a'),
        option_b: formData.get('option_b'),
        option_c: formData.get('option_c'),
        option_d: formData.get('option_d'),
        correct_answer: formData.get('correct_answer'),
        explanation: formData.get('explanation'),
        points: parseInt(formData.get('points'))
    };
    
    try {
        const response = await fetch(`${API_BASE}/questions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify(questionData)
        });
        
        if (response.ok) {
            showMessage('✅ Thêm câu hỏi thành công!', 'success');
            loadQuestionsManagement();
        } else {
            showMessage('❌ Lỗi khi thêm câu hỏi!', 'error');
        }
    } catch (error) {
        console.error('Error adding question:', error);
        showMessage('❌ Lỗi khi thêm câu hỏi!', 'error');
    }
}

async function deleteQuestion(questionId) {
    if (!confirm('Bạn có chắc muốn xóa câu hỏi này?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/questions/${questionId}`, {
            method: 'DELETE',
            credentials: 'include'
        });
        
        if (response.ok) {
            showMessage('✅ Xóa câu hỏi thành công!', 'success');
            loadQuestionsManagement();
        } else {
            showMessage('❌ Lỗi khi xóa câu hỏi!', 'error');
        }
    } catch (error) {
        console.error('Error deleting question:', error);
        showMessage('❌ Lỗi khi xóa câu hỏi!', 'error');
    }
}

async function loadResultsAnalysis() {
    try {
        const response = await fetch(`${API_BASE}/quiz/results`, {
            credentials: 'include'
        });
        
        if (response.ok) {
            const results = await response.json();
            showResultsAnalysis(results);
        } else {
            showMessage('Không thể tải kết quả bài làm!', 'error');
        }
    } catch (error) {
        console.error('Error loading results:', error);
        showMessage('Lỗi khi tải kết quả bài làm!', 'error');
    }
}

function showResultsAnalysis(results) {
    const teacherContent = document.getElementById('teacherContent');
    teacherContent.innerHTML = `
        <div class="results-section">
            <h3>📊 Phân tích kết quả bài làm</h3>
            
            <div class="results-summary">
                <div class="summary-card">
                    <h4>Tổng bài làm</h4>
                    <p>${results.length}</p>
                </div>
                <div class="summary-card">
                    <h4>Điểm trung bình</h4>
                    <p>${calculateAverageScore(results)}</p>
                </div>
                <div class="summary-card">
                    <h4>Tỷ lệ đúng</h4>
                    <p>${calculateAverageAccuracy(results)}%</p>
                </div>
            </div>
            
            <div class="results-list">
                ${results.map(result => `
                    <div class="result-card">
                        <div class="result-header">
                            <h4>${result.student_name} - ${result.lesson_title}</h4>
                            <span class="result-date">${formatDate(result.answered_at)}</span>
                        </div>
                        <div class="result-details">
                            <p><strong>Điểm:</strong> ${result.points_earned}/${result.total_points}</p>
                            <p><strong>Số câu đúng:</strong> ${result.correct_answers}/${result.total_questions}</p>
                            <p><strong>Thời gian:</strong> ${formatTime(result.time_taken)}</p>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function calculateAverageScore(results) {
    if (results.length === 0) return 0;
    const totalScore = results.reduce((sum, result) => sum + result.points_earned, 0);
    return (totalScore / results.length).toFixed(1);
}

function calculateAverageAccuracy(results) {
    if (results.length === 0) return 0;
    const totalAccuracy = results.reduce((sum, result) => {
        return sum + (result.correct_answers / result.total_questions * 100);
    }, 0);
    return (totalAccuracy / results.length).toFixed(1);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN') + ' ' + date.toLocaleTimeString('vi-VN');
}

// Hàm bắt đầu làm bài quiz
async function startQuiz(lessonId) {
    try {
        const response = await fetch(`${API_BASE}/questions/${lessonId}`, {
            credentials: 'include'
        });
        
        if (response.ok) {
            const questions = await response.json();
            if (questions.length === 0) {
                showMessage('Chưa có câu hỏi cho bài học này!', 'error');
                return;
            }
            
            currentQuiz = {
                lessonId: lessonId,
                questions: questions,
                totalQuestions: questions.length,
                startTime: new Date()
            };
            currentQuestionIndex = 0;
            quizAnswers = [];
            quizStartTime = new Date();
            
            showQuizInterface();
            displayCurrentQuestion();
        } else {
            showMessage('Không thể tải câu hỏi!', 'error');
        }
    } catch (error) {
        console.error('Error loading questions:', error);
        showMessage('Lỗi khi tải câu hỏi!', 'error');
    }
}

// Hiển thị giao diện làm bài
function showQuizInterface() {
    const mainContent = document.querySelector('.main-content');
    mainContent.innerHTML = `
        <div class="quiz-container">
            <div class="quiz-header">
                <h2>🎯 Làm bài trắc nghiệm</h2>
                <div class="quiz-info">
                    <span class="quiz-progress">Câu ${currentQuestionIndex + 1} / ${currentQuiz.totalQuestions}</span>
                    <span class="quiz-time" id="quizTimer">00:00</span>
                </div>
            </div>
            
            <div class="quiz-progress-bar">
                <div class="progress-fill" id="progressFill"></div>
            </div>
            
            <div class="question-container" id="questionContainer">
                <!-- Câu hỏi sẽ được hiển thị ở đây -->
            </div>
            
            <div class="quiz-navigation">
                <button class="btn btn-secondary" onclick="previousQuestion()" id="prevBtn" disabled>
                    ← Câu trước
                </button>
                <button class="btn btn-primary" onclick="nextQuestion()" id="nextBtn">
                    Câu tiếp →
                </button>
            </div>
        </div>
    `;
    
    // Bắt đầu đếm thời gian
    startQuizTimer();
}

// Hiển thị câu hỏi hiện tại
function displayCurrentQuestion() {
    const question = currentQuiz.questions[currentQuestionIndex];
    const questionContainer = document.getElementById('questionContainer');
    
    questionContainer.innerHTML = `
        <div class="question-card">
            <div class="question-header">
                <span class="question-number">Câu ${currentQuestionIndex + 1}</span>
                <span class="question-points">${question.points} điểm</span>
            </div>
            
            <div class="question-text">
                ${question.question_text}
            </div>
            
            <div class="options-container">
                <button class="option-btn" data-option="A" onclick="selectAnswer('A')">
                    <span class="option-label">A.</span>
                    <span class="option-text">${question.option_a}</span>
                </button>
                <button class="option-btn" data-option="B" onclick="selectAnswer('B')">
                    <span class="option-label">B.</span>
                    <span class="option-text">${question.option_b}</span>
                </button>
                <button class="option-btn" data-option="C" onclick="selectAnswer('C')">
                    <span class="option-label">C.</span>
                    <span class="option-text">${question.option_c}</span>
                </button>
                <button class="option-btn" data-option="D" onclick="selectAnswer('D')">
                    <span class="option-label">D.</span>
                    <span class="option-text">${question.option_d}</span>
                </button>
            </div>
        </div>
    `;
    
    // Cập nhật trạng thái nút
    updateNavigationButtons();
    updateProgressBar();
    
    // Đánh dấu câu đã trả lời
    if (quizAnswers[currentQuestionIndex]) {
        highlightSelectedAnswer(quizAnswers[currentQuestionIndex]);
    }
}

// Chọn đáp án
function selectAnswer(option) {
    // Bỏ chọn tất cả
    document.querySelectorAll('.option-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    
    // Chọn đáp án mới
    const selectedBtn = document.querySelector(`[data-option="${option}"]`);
    selectedBtn.classList.add('selected');
    
    // Lưu đáp án
    quizAnswers[currentQuestionIndex] = option;
    
    // Cập nhật trạng thái nút
    updateNavigationButtons();
}

// Đánh dấu đáp án đã chọn
function highlightSelectedAnswer(option) {
    document.querySelectorAll('.option-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    
    const selectedBtn = document.querySelector(`[data-option="${option}"]`);
    if (selectedBtn) {
        selectedBtn.classList.add('selected');
    }
}

// Câu trước
function previousQuestion() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        displayCurrentQuestion();
    }
}

// Câu tiếp
function nextQuestion() {
    if (currentQuestionIndex < currentQuiz.totalQuestions - 1) {
        currentQuestionIndex++;
        displayCurrentQuestion();
    } else {
        finishQuiz();
    }
}

// Cập nhật nút điều hướng
function updateNavigationButtons() {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    
    prevBtn.disabled = currentQuestionIndex === 0;
    
    if (currentQuestionIndex === currentQuiz.totalQuestions - 1) {
        nextBtn.textContent = 'Hoàn thành';
        nextBtn.className = 'btn btn-success';
    } else {
        nextBtn.textContent = 'Câu tiếp →';
        nextBtn.className = 'btn btn-primary';
    }
}

// Cập nhật thanh tiến độ
function updateProgressBar() {
    const progressFill = document.getElementById('progressFill');
    const progress = ((currentQuestionIndex + 1) / currentQuiz.totalQuestions) * 100;
    progressFill.style.width = `${progress}%`;
}

// Bắt đầu đếm thời gian
function startQuizTimer() {
    const timerElement = document.getElementById('quizTimer');
    
    const timer = setInterval(() => {
        const now = new Date();
        const elapsed = Math.floor((now - quizStartTime) / 1000);
        const minutes = Math.floor(elapsed / 60);
        const seconds = elapsed % 60;
        
        timerElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }, 1000);
    
    // Lưu timer để có thể dừng sau
    currentQuiz.timer = timer;
}

// Hoàn thành bài quiz
async function finishQuiz() {
    const answeredQuestions = quizAnswers.filter(answer => answer !== undefined).length;
    const totalQuestions = currentQuiz.totalQuestions;
    
    if (answeredQuestions < totalQuestions) {
        const confirmFinish = confirm(`Bạn chỉ trả lời ${answeredQuestions}/${totalQuestions} câu. Bạn có chắc muốn nộp bài?`);
        if (!confirmFinish) {
            return;
        }
    }
    
    // Dừng timer
    if (currentQuiz.timer) {
        clearInterval(currentQuiz.timer);
    }
    
    // Gửi kết quả lên server
    try {
        const response = await fetch(`${API_BASE}/quiz/submit`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({
                lesson_id: currentQuiz.lessonId,
                answers: quizAnswers,
                time_taken: Math.floor((new Date() - quizStartTime) / 1000)
            })
        });
        
        if (response.ok) {
            const result = await response.json();
            showQuizResult(result);
        } else {
            showMessage('Lỗi khi nộp bài!', 'error');
        }
    } catch (error) {
        console.error('Error submitting quiz:', error);
        showMessage('Lỗi khi nộp bài!', 'error');
    }
}

// Hiển thị kết quả bài quiz
function showQuizResult(result) {
    const mainContent = document.querySelector('.main-content');
    mainContent.innerHTML = `
        <div class="quiz-result">
            <div class="result-header">
                <h2>🎉 Kết quả bài làm</h2>
                <div class="result-summary">
                    <div class="result-item">
                        <span class="result-label">Điểm số:</span>
                        <span class="result-value">${result.score}/${result.total_points}</span>
                    </div>
                    <div class="result-item">
                        <span class="result-label">Số câu đúng:</span>
                        <span class="result-value">${result.correct_answers}/${result.total_questions}</span>
                    </div>
                    <div class="result-item">
                        <span class="result-label">Thời gian:</span>
                        <span class="result-value">${formatTime(result.time_taken)}</span>
                    </div>
                    <div class="result-item">
                        <span class="result-label">Điểm nhận được:</span>
                        <span class="result-value">+${result.points_earned} điểm</span>
                    </div>
                </div>
            </div>
            
            <div class="result-actions">
                <button class="btn btn-primary" onclick="loadLessons()">
                    ← Quay lại bài học
                </button>
                <button class="btn btn-secondary" onclick="showQuizReview()">
                    Xem lại bài làm
                </button>
            </div>
        </div>
    `;
}

// Hiển thị xem lại bài làm
function showQuizReview() {
    const mainContent = document.querySelector('.main-content');
    let reviewHTML = `
        <div class="quiz-review">
            <div class="review-header">
                <h2>📝 Xem lại bài làm</h2>
                <button class="btn btn-secondary" onclick="loadLessons()">
                    ← Quay lại bài học
                </button>
            </div>
            <div class="review-questions">
    `;
    
    currentQuiz.questions.forEach((question, index) => {
        const userAnswer = quizAnswers[index];
        const isCorrect = userAnswer === question.correct_answer;
        
        reviewHTML += `
            <div class="review-question ${isCorrect ? 'correct' : 'incorrect'}">
                <div class="question-header">
                    <span class="question-number">Câu ${index + 1}</span>
                    <span class="question-status ${isCorrect ? 'correct' : 'incorrect'}">
                        ${isCorrect ? '✅ Đúng' : '❌ Sai'}
                    </span>
                </div>
                <div class="question-text">${question.question_text}</div>
                <div class="question-options">
                    <div class="option ${question.correct_answer === 'A' ? 'correct-answer' : ''} ${userAnswer === 'A' ? 'user-answer' : ''}">
                        A. ${question.option_a}
                    </div>
                    <div class="option ${question.correct_answer === 'B' ? 'correct-answer' : ''} ${userAnswer === 'B' ? 'user-answer' : ''}">
                        B. ${question.option_b}
                    </div>
                    <div class="option ${question.correct_answer === 'C' ? 'correct-answer' : ''} ${userAnswer === 'C' ? 'user-answer' : ''}">
                        C. ${question.option_c}
                    </div>
                    <div class="option ${question.correct_answer === 'D' ? 'correct-answer' : ''} ${userAnswer === 'D' ? 'user-answer' : ''}">
                        D. ${question.option_d}
                    </div>
                </div>
                ${question.explanation ? `
                    <div class="question-explanation">
                        <strong>Giải thích:</strong> ${question.explanation}
                    </div>
                ` : ''}
            </div>
        `;
    });
    
    reviewHTML += `
            </div>
        </div>
    `;
    
    mainContent.innerHTML = reviewHTML;
}

// Format thời gian
function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

async function loadUserBadges() {
  try {
    const response = await fetch(`${API_BASE}/user/badges`, {
      credentials: 'include'
    });
    const badges = await response.json();
    
    if (badges.length > 0) {
      const badgeHTML = badges.map(badge => 
        `<span class="badge" title="${badge.description}">${badge.icon} ${badge.name}</span>`
      ).join(' ');
      
      const userInfo = document.getElementById('userInfo');
      userInfo.innerHTML += `<div style="margin-top:15px; text-align:center;">
        <div style="margin-bottom:10px; font-weight:bold;">🏅 Huy hiệu:</div>
        ${badgeHTML}
      </div>`;
    }
  } catch (error) {
    console.error('Error loading badges:', error);
  }
}

function startLesson(lessonId) {
  showMessage(`🎯 Bắt đầu bài học: ${lessonId}`, 'success');
  // Chuyển sang tab lập trình
  showContentTab('programming');
  // TODO: Load lesson content
}

function showTab(tabName) {
  // Ẩn tất cả các tab
  document.getElementById('loginSection').classList.add('hidden');
  document.getElementById('registerSection').classList.add('hidden');
  
  // Hiển thị tab được chọn
  document.getElementById(tabName).classList.remove('hidden');
  
  // Cập nhật trạng thái active của các nút tab
  document.querySelectorAll('.nav-tabs .tab-btn').forEach(btn => btn.classList.remove('active'));
  event.target.classList.add('active');
}

function showContentTab(tabName) {
  // Ẩn tất cả các content tab
  document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
  
  // Hiển thị tab được chọn
  document.getElementById(tabName).classList.add('active');
  
  // Cập nhật trạng thái active của các nút tab
  document.querySelectorAll('.main-content .nav-tabs .tab-btn').forEach(btn => btn.classList.remove('active'));
  event.target.classList.add('active');
  
  // Load content based on tab
  if (tabName === 'studentsManagement') {
    loadStudentsManagement();
  } else if (tabName === 'questionsManagement') {
    loadQuestionsManagement();
  } else if (tabName === 'resultsAnalysis') {
    loadResultsAnalysis();
  } else if (tabName === 'teacherDashboard') {
    loadTeacherDashboard();
  }
}

function togglePassword(inputId) {
  const input = document.getElementById(inputId);
  input.type = input.type === 'password' ? 'text' : 'password';
}

// Kiểm tra session khi load trang
window.addEventListener('DOMContentLoaded', async () => {
  // Test backend connection first
  try {
    const testResponse = await fetch(`${API_BASE}/test`, {
      credentials: 'include'
    });
    
    if (testResponse.ok) {
      console.log('✅ Backend connection successful');
    } else {
      console.log('❌ Backend connection failed');
      return;
    }
  } catch (error) {
    console.log('❌ Backend connection error:', error.message);
    return;
  }
  
  // Kiểm tra xem có session đang active không
  try {
    const response = await fetch(`${API_BASE}/user/current`, {
      credentials: 'include'
    });
    
    if (response.ok) {
      // Có session active, load thông tin user
      const user = await response.json();
      currentUser = user;
      showUserInfo(currentUser);
      showMainUI(currentUser);
      initBlockly();
      loadUserBadges();
      console.log('User session found and loaded');
    } else {
      console.log('No active session');
    }
  } catch (error) {
    console.log('No active session or connection error');
  }
});