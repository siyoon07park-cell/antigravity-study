// Data Models
let currentUser = null;
let library = []; 

// DOM Elements
const views = document.querySelectorAll('.view');
const navItems = document.querySelectorAll('.nav-item');
const navbar = document.getElementById('navbar');
const authToggleBtn = document.getElementById('auth-toggle-btn');
const authToggleText = document.getElementById('auth-toggle-text');
const passwordConfirmGroup = document.getElementById('passwordConfirmGroup');
const authForm = document.getElementById('auth-form');

// State
let isLoginMode = true;

// Initialize
function init() {
    try {
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    } catch(e) { console.warn("아이콘 로드 실패", e); }
    
    try {
        const storedUser = localStorage.getItem('readlog_user');
        if (storedUser) {
            currentUser = JSON.parse(storedUser);
            const storedLibrary = localStorage.getItem(`readlog_lib_${currentUser.email}`);
            if(storedLibrary) library = JSON.parse(storedLibrary);
            showView('library');
            renderLibrary();
        } else {
            showView('auth');
        }
    } catch(e) {
        console.error("초기화 오류:", e);
        showView('auth');
    }
    
    try {
        setupEventListeners();
    } catch(e) {
        alert("이벤트 설정 오류: " + e.message);
    }
}

function saveLibrary() {
    if(currentUser) {
        localStorage.setItem(`readlog_lib_${currentUser.email}`, JSON.stringify(library));
    }
}

// Navigation
function showView(viewId) {
    views.forEach(v => v.classList.remove('active'));
    const target = document.getElementById(`${viewId}-view`);
    if(target) target.classList.add('active');
    
    if (viewId === 'auth') {
        navbar.classList.add('hidden');
    } else {
        navbar.classList.remove('hidden');
        navItems.forEach(item => {
            item.classList.remove('active');
            if(item.dataset.view === viewId) item.classList.add('active');
        });
    }

    if(viewId === 'library') renderLibrary();
    if(viewId === 'stats') renderStats();
}

// Event Listeners
function setupEventListeners() {
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            showView(e.target.dataset.view);
        });
    });

    document.getElementById('logoutBtn').addEventListener('click', () => {
        currentUser = null;
        library = [];
        localStorage.removeItem('readlog_user');
        showView('auth');
    });

    authToggleBtn.addEventListener('click', (e) => {
        e.preventDefault();
        isLoginMode = !isLoginMode;
        if (isLoginMode) {
            passwordConfirmGroup.classList.add('hidden');
            document.getElementById('authSubmitBtn').textContent = '로그인';
            authToggleText.innerHTML = `계정이 없으신가요? <a href="#" id="auth-toggle-btn">회원가입</a>`;
        } else {
            passwordConfirmGroup.classList.remove('hidden');
            document.getElementById('authSubmitBtn').textContent = '회원가입';
            authToggleText.innerHTML = `이미 계정이 있으신가요? <a href="#" id="auth-toggle-btn">로그인</a>`;
        }
        document.getElementById('auth-toggle-btn').addEventListener('click', setupEventListeners);
    });

    authForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        
        if (!isLoginMode) {
            const confirm = document.getElementById('passwordConfirm').value;
            if (password !== confirm) {
                alert('비밀번호가 일치하지 않습니다.');
                return;
            }
        }
        
        currentUser = { email };
        localStorage.setItem('readlog_user', JSON.stringify(currentUser));
        
        const storedLibrary = localStorage.getItem(`readlog_lib_${currentUser.email}`);
        library = storedLibrary ? JSON.parse(storedLibrary) : [];
        
        showView('library');
    });

    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            renderLibrary(e.target.dataset.status);
        });
    });

    document.getElementById('searchBtn').addEventListener('click', performSearch);
    document.getElementById('searchInput').addEventListener('keypress', (e) => {
        if(e.key === 'Enter') performSearch();
    });

    document.getElementById('backToLibraryBtn').addEventListener('click', () => {
        showView('library');
    });

    document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
}

// Mock Database
const mockDatabase = [
    { id: 'b1', title: '데미안', author: '헤르만 헤세', cover: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=300' },
    { id: 'b2', title: '참을 수 없는 존재의 가벼움', author: '밀란 쿤데라', cover: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=300' },
    { id: 'b3', title: '소년이 온다', author: '한강', cover: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80&w=300' },
    { id: 'b4', title: '코스모스', author: '칼 세이건', cover: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=300' },
    { id: 'b5', title: '노르웨이의 숲', author: '무라카미 하루키', cover: 'https://images.unsplash.com/photo-1511108690759-009324a5033e?auto=format&fit=crop&q=80&w=300' },
    { id: 'b6', title: '이기적 유전자', author: '리처드 도킨스', cover: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&q=80&w=300' },
    { id: 'b7', title: '총, 균, 쇠', author: '재레드 다이아몬드', cover: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80&w=300' },
    { id: 'b8', title: '사피엔스', author: '유발 하라리', cover: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=300' },
    { id: 'b9', title: '아몬드', author: '손원평', cover: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=300' },
    { id: 'b10', title: '파친코', author: '이민진', cover: 'https://images.unsplash.com/photo-1511108690759-009324a5033e?auto=format&fit=crop&q=80&w=300' },
    { id: 'b11', title: '해리 포터와 마법사의 돌', author: 'J.K. 롤링', cover: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=300' },
    { id: 'b12', title: '채식주의자', author: '한강', cover: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&q=80&w=300' }
];

let currentSearchResults = [];

function performSearch() {
    const query = document.getElementById('searchInput').value.trim();
    if (!query) {
        alert("검색어를 입력해주세요!");
        return;
    }

    const container = document.getElementById('search-results');
    container.innerHTML = '';
    
    // 1. 내장 데이터 검색
    const lowerQuery = query.toLowerCase();
    const results = mockDatabase.filter(b => b.title.toLowerCase().includes(lowerQuery) || b.author.toLowerCase().includes(lowerQuery));
    
    // 2. 만약 결과가 없으면 사용자가 직접 추가할 수 있도록 가상 데이터 생성!
    if (results.length === 0) {
        results.push({
            id: 'custom_' + Date.now(),
            title: query,
            author: '알 수 없음 (직접 검색됨)',
            cover: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=300'
        });
    }

    currentSearchResults = results;

    results.forEach(book => {
        const card = document.createElement('div');
        card.className = 'book-card';
        card.innerHTML = `
            <div class="book-cover">
                <img src="${book.cover}" alt="cover">
            </div>
            <div class="book-info">
                <div class="book-title" style="display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">${book.title}</div>
                <div class="book-author" style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${book.author}</div>
                <button class="btn btn-primary btn-sm mt-2 w-full" onclick="openAddBookModal('${book.id}')">서재에 추가</button>
            </div>
        `;
        container.appendChild(card);
    });
}

window.openAddBookModal = function(bookId) {
    const book = currentSearchResults.find(b => b.id === bookId);
    if(!book) return alert("오류: 책 데이터를 찾을 수 없습니다.");
    
    const modalBody = document.getElementById('modal-body');
    modalBody.innerHTML = `
        <div style="margin-bottom: 2rem;">
            <h2 style="font-size:1.5rem; font-weight:700;">서재에 추가</h2>
        </div>
        <div style="display:flex; gap:1rem; margin-bottom: 1rem;">
            <img src="${book.cover}" style="width: 80px; border-radius: 8px; object-fit:cover;">
            <div>
                <strong style="font-size:1.125rem;">${book.title}</strong>
                <p class="text-muted">${book.author}</p>
            </div>
        </div>
        <div class="input-group">
            <label>독서 상태</label>
            <select id="addStatus">
                <option value="planned">읽을 예정</option>
                <option value="reading">읽는 중</option>
                <option value="completed">완독</option>
            </select>
        </div>
        <button class="btn btn-primary w-full" onclick="addBookToLibrary('${book.id}')">추가하기</button>
    `;
    document.getElementById('modal').classList.remove('hidden');
}

window.addBookToLibrary = function(bookId) {
    const book = currentSearchResults.find(b => b.id === bookId);
    const status = document.getElementById('addStatus').value;
    
    if(library.find(b => b.id === bookId)) {
        alert('이미 서재에 있는 책입니다.');
        closeModal();
        return;
    }

    library.push({
        ...book,
        status,
        startDate: status !== 'planned' ? new Date().toISOString().split('T')[0] : '',
        endDate: status === 'completed' ? new Date().toISOString().split('T')[0] : '',
        rating: 0,
        review: { title: '', content: '' },
        quotes: []
    });
    
    saveLibrary();
    closeModal();
    showView('library');
}

function closeModal() {
    document.getElementById('modal').classList.add('hidden');
}

function renderLibrary(filterStatus = 'all') {
    const container = document.getElementById('library-grid');
    container.innerHTML = '';
    
    const filtered = filterStatus === 'all' ? library : library.filter(b => b.status === filterStatus);
    
    if(filtered.length === 0) {
        container.innerHTML = '<p class="text-muted" style="text-align:center; margin-top: 2rem; grid-column: 1 / -1;">서재가 비어있습니다. 책 검색에서 도서를 추가해보세요.</p>';
        return;
    }

    const statusMap = { 'planned': '읽을 예정', 'reading': '읽는 중', 'completed': '완독' };

    filtered.forEach(book => {
        const card = document.createElement('div');
        card.className = 'book-card';
        card.onclick = () => renderBookDetail(book.id);
        card.innerHTML = `
            <div class="book-cover">
                <img src="${book.cover}" alt="cover">
            </div>
            <div class="book-info">
                <div class="book-title">${book.title}</div>
                <div class="book-author">${book.author}</div>
                <div class="book-status">${statusMap[book.status]}</div>
            </div>
        `;
        container.appendChild(card);
    });
}

function renderBookDetail(bookId) {
    const book = library.find(b => b.id === bookId);
    const container = document.querySelector('.detail-container');
    
    container.innerHTML = `
        <div class="detail-layout">
            <div class="detail-cover">
                <img src="${book.cover}" alt="cover">
            </div>
            <div class="detail-info">
                <h2 class="detail-title">${book.title}</h2>
                <p class="detail-author">${book.author}</p>
                
                <div class="input-group">
                    <label>상태</label>
                    <select id="detailStatus" onchange="updateBookStatus('${book.id}', this.value)">
                        <option value="planned" ${book.status === 'planned' ? 'selected' : ''}>읽을 예정</option>
                        <option value="reading" ${book.status === 'reading' ? 'selected' : ''}>읽는 중</option>
                        <option value="completed" ${book.status === 'completed' ? 'selected' : ''}>완독</option>
                    </select>
                </div>

                <div class="section-title">감상문</div>
                <div class="input-group">
                    <input type="text" id="reviewTitle" placeholder="감상문 제목" value="${book.review.title}">
                </div>
                <div class="input-group">
                    <textarea id="reviewContent" rows="5" placeholder="감상 내용을 적어보세요...">${book.review.content}</textarea>
                </div>
                <button class="btn btn-outline mb-4" onclick="saveReview('${book.id}')">감상문 저장</button>

                <div class="section-title">명문장 기록</div>
                <div class="input-group" style="display:flex; gap:0.5rem;">
                    <input type="text" id="quoteText" placeholder="인상 깊은 문장" style="flex:1;">
                    <input type="text" id="quotePage" placeholder="p. 12" style="width:80px;">
                    <button class="btn btn-primary" onclick="addQuote('${book.id}')">추가</button>
                </div>
                <div id="quoteList">
                    ${book.quotes.map((q, idx) => `
                        <div class="quote-card flex justify-between">
                            <div>"${q.text}" <span class="text-muted ml-2">- ${q.page}</span></div>
                            <button class="btn btn-ghost btn-sm" onclick="deleteQuote('${book.id}', ${idx})">삭제</button>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
    if (typeof lucide !== 'undefined') lucide.createIcons();
    showView('book-detail');
}

window.updateBookStatus = function(id, status) {
    const book = library.find(b => b.id === id);
    book.status = status;
    if(status === 'completed' && !book.endDate) book.endDate = new Date().toISOString().split('T')[0];
    saveLibrary();
}

window.saveReview = function(id) {
    const book = library.find(b => b.id === id);
    book.review.title = document.getElementById('reviewTitle').value;
    book.review.content = document.getElementById('reviewContent').value;
    saveLibrary();
    alert('저장되었습니다.');
}

window.addQuote = function(id) {
    const text = document.getElementById('quoteText').value;
    const page = document.getElementById('quotePage').value;
    if(!text) return;
    
    const book = library.find(b => b.id === id);
    book.quotes.push({ text, page });
    saveLibrary();
    renderBookDetail(id);
}

window.deleteQuote = function(id, idx) {
    const book = library.find(b => b.id === id);
    book.quotes.splice(idx, 1);
    saveLibrary();
    renderBookDetail(id);
}

function renderStats() {
    const total = library.length;
    const completed = library.filter(b => b.status === 'completed').length;
    
    document.getElementById('stat-total-books').textContent = total + '권';
    document.getElementById('stat-completed-books').textContent = completed + '권';
}

// Start
document.addEventListener('DOMContentLoaded', init);
