import { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  FolderOpen,
  HelpCircle,
  LogOut,
  Search,
  Plus,
  Trash2,
  Edit2
} from 'lucide-react';
import './App.css';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://interview-backend-production-7d41.up.railway.app';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [categories, setCategories] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Form states
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCategory, setEditingCategory] = useState(null);

  const [newQuestionText, setNewQuestionText] = useState('');
  const [newQuestionAnswer, setNewQuestionAnswer] = useState('');
  const [newQuestionCategoryId, setNewQuestionCategoryId] = useState('');
  const [editingQuestion, setEditingQuestion] = useState(null);

  // Filters & Messages
  const [filterCategoryId, setFilterCategoryId] = useState('');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, type: '', id: null, title: '', description: '' });

  // Fetch initial data
  useEffect(() => {
    fetchCategories();
    fetchQuestions();
  }, []);

  // Clear alerts after 4 seconds
  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError(null);
        setSuccess(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);

  const fetchCategories = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/categories`);
      if (!res.ok) throw new Error('Failed to fetch categories');
      const data = await res.json();
      setCategories(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const fetchQuestions = async (catId = '') => {
    try {
      const url = catId
        ? `${API_BASE_URL}/questions?categoryId=${catId}`
        : `${API_BASE_URL}/questions`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch questions');
      const data = await res.json();
      setQuestions(data);
    } catch (err) {
      setError(err.message);
    }
  };

  // CATEGORIES CRUD
  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    try {
      const res = await fetch(`${API_BASE_URL}/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newCategoryName })
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to create category');
      }
      setNewCategoryName('');
      setSuccess('Category created successfully!');
      fetchCategories();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUpdateCategory = async (e) => {
    e.preventDefault();
    if (!editingCategory || !editingCategory.name.trim()) return;
    try {
      const res = await fetch(`${API_BASE_URL}/categories/${editingCategory.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: editingCategory.name })
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to update category');
      }
      setEditingCategory(null);
      setSuccess('Category updated successfully!');
      fetchCategories();
      fetchQuestions(filterCategoryId);
    } catch (err) {
      setError(err.message);
    }
  };

  const triggerDeleteCategory = (id) => {
    setDeleteModal({
      isOpen: true,
      type: 'category',
      id,
      title: 'Kategoriyani o\'chirish?',
      description: 'Ishonchingiz komilmi? Ushbu kategoriyani o\'chirish undagi barcha savollarning o\'chib ketishiga olib keladi!'
    });
  };

  const confirmDelete = async () => {
    const { type, id } = deleteModal;
    if (!id) return;
    try {
      if (type === 'category') {
        const res = await fetch(`${API_BASE_URL}/categories/${id}`, {
          method: 'DELETE'
        });
        if (!res.ok) throw new Error('Failed to delete category');
        setSuccess('Category and its questions deleted successfully!');
        fetchCategories();
        fetchQuestions(filterCategoryId);
      } else if (type === 'question') {
        const res = await fetch(`${API_BASE_URL}/questions/${id}`, {
          method: 'DELETE'
        });
        if (!res.ok) throw new Error('Failed to delete question');
        setSuccess('Question deleted successfully!');
        fetchQuestions(filterCategoryId);
        fetchCategories();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleteModal({ isOpen: false, type: '', id: null, title: '', description: '' });
    }
  };

  // QUESTIONS CRUD
  const handleCreateQuestion = async (e) => {
    e.preventDefault();
    if (!newQuestionText.trim() || !newQuestionAnswer.trim() || !newQuestionCategoryId) {
      setError('Please fill in all fields for the question.');
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/questions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionText: newQuestionText,
          answerText: newQuestionAnswer,
          categoryId: parseInt(newQuestionCategoryId, 10)
        })
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to create question');
      }
      setNewQuestionText('');
      setNewQuestionAnswer('');
      setNewQuestionCategoryId('');
      setSuccess('Question created successfully!');
      fetchQuestions(filterCategoryId);
      fetchCategories();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUpdateQuestion = async (e) => {
    e.preventDefault();
    if (!editingQuestion || !editingQuestion.questionText.trim() || !editingQuestion.answerText.trim() || !editingQuestion.categoryId) {
      setError('All fields are required to update a question.');
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/questions/${editingQuestion.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionText: editingQuestion.questionText,
          answerText: editingQuestion.answerText,
          categoryId: parseInt(editingQuestion.categoryId, 10)
        })
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to update question');
      }
      setEditingQuestion(null);
      setSuccess('Question updated successfully!');
      fetchQuestions(filterCategoryId);
      fetchCategories();
    } catch (err) {
      setError(err.message);
    }
  };

  const triggerDeleteQuestion = (id) => {
    setDeleteModal({
      isOpen: true,
      type: 'question',
      id,
      title: 'Savolni o\'chirish?',
      description: 'Ushbu savolni butunlay o\'chirishni xohlaysizmi?'
    });
  };

  const handleFilterChange = (categoryId) => {
    setFilterCategoryId(categoryId);
    fetchQuestions(categoryId);
  };

  // Filtered categories based on query
  const filteredCategories = categories.filter(cat => 
    cat.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Filtered questions based on query
  const filteredQuestions = questions.filter(q => 
    q.questionText.toLowerCase().includes(searchQuery.toLowerCase()) ||
    q.answerText.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getPageTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Bosh sahifa';
      case 'categories': return 'Mavzular (Kategoriyalar)';
      case 'questions': return 'Savollar';
      default: return 'Admin Panel';
    }
  };

  const getSubtitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Tizim bo\'yicha umumiy statistika';
      case 'categories': return `Jami ${filteredCategories.length} ta kategoriya`;
      case 'questions': return `Jami ${filteredQuestions.length} ta savol`;
      default: return 'Tizimni boshqarish bo\'limi';
    }
  };

  return (
    <div className="admin-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="logo-container">
            <h2>Admin Panel</h2>
          </div>
          <nav className="nav-menu">
            <button 
              className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              <LayoutDashboard size={18} /> Bosh sahifa
            </button>
            <button 
              className={`nav-item ${activeTab === 'categories' ? 'active' : ''}`}
              onClick={() => setActiveTab('categories')}
            >
              <FolderOpen size={18} /> Kategoriyalar
            </button>
            <button 
              className={`nav-item ${activeTab === 'questions' ? 'active' : ''}`}
              onClick={() => setActiveTab('questions')}
            >
              <HelpCircle size={18} /> Savollar
            </button>
          </nav>
        </div>
        
        <div className="sidebar-bottom">
          <button 
            className="nav-item nav-item-logout"
            onClick={() => window.confirm('Tizimdan chiqmoqchimisiz?')}
          >
            <LogOut size={18} /> Chiqish
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Content Header */}
        <div className="content-header">
          <div className="header-title-area">
            <h1>{getPageTitle()}</h1>
            <p>{getSubtitle()}</p>
          </div>
          
          {/* Show search bar on categories and questions tabs */}
          {activeTab !== 'dashboard' && (
            <div className="search-wrapper">
              <Search className="search-icon" size={18} />
              <input 
                type="text" 
                className="search-input" 
                placeholder="Qidiruv..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          )}
        </div>

        {/* Alerts */}
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="tab-pane">
            <div className="stats-grid">
              <div className="stat-card" onClick={() => setActiveTab('categories')}>
                <h3>Jami Mavzular</h3>
                <p className="stat-num">{categories.length}</p>
                <span className="stat-link">Mavzularni boshqarish &rarr;</span>
              </div>
              <div className="stat-card" onClick={() => setActiveTab('questions')}>
                <h3>Jami Savollar</h3>
                <p className="stat-num">{questions.length}</p>
                <span className="stat-link">Savollarni boshqarish &rarr;</span>
              </div>
            </div>
            <div className="welcome-banner">
              <h2>Xush kelibsiz!</h2>
              <p>Mavzular va savollar bazasini boshqarish uchun chap tarafdagi bo'limlardan foydalaning. O'zgarishlar foydalanuvchi interfeysida real vaqt rejimida aks etadi.</p>
            </div>
          </div>
        )}

        {/* Categories Tab */}
        {activeTab === 'categories' && (
          <div className="tab-pane animate-fade-in">
            <div className="grid-two-cols">
              {/* Form */}
              <div className="form-card">
                <h2>{editingCategory ? 'Kategoriyani tahrirlash' : 'Yangi kategoriya yaratish'}</h2>
                <form onSubmit={editingCategory ? handleUpdateCategory : handleCreateCategory}>
                  <div className="form-group">
                    <label htmlFor="catName">Kategoriya nomi</label>
                    <input 
                      id="catName"
                      type="text" 
                      placeholder="Masalan: JavaScript, System Design"
                      value={editingCategory ? editingCategory.name : newCategoryName}
                      onChange={(e) => editingCategory 
                        ? setEditingCategory({ ...editingCategory, name: e.target.value })
                        : setNewCategoryName(e.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary">
                      {editingCategory ? 'Yangilash' : 'Yaratish'}
                    </button>
                    {editingCategory && (
                      <button 
                        type="button" 
                        className="btn btn-secondary"
                        onClick={() => setEditingCategory(null)}
                      >
                        Bekor qilish
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* List */}
              <div className="list-card">
                <h2>Kategoriyalar ro'yxati ({filteredCategories.length})</h2>
                {filteredCategories.length === 0 ? (
                  <p className="empty-text">Kategoriyalar topilmadi.</p>
                ) : (
                  <div className="table-responsive">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Nomi</th>
                          <th>Savollar soni</th>
                          <th>Amallar</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredCategories.map((cat) => (
                          <tr key={cat.id}>
                            <td className="font-semibold">{cat.name}</td>
                            <td>{cat.questionCount || 0} ta savol</td>
                            <td className="actions-cell">
                              <button 
                                className="btn btn-sm btn-outline"
                                onClick={() => setEditingCategory({ id: cat.id, name: cat.name })}
                              >
                                <Edit2 size={12} /> Tahrirlash
                              </button>
                              <button 
                                className="btn btn-sm btn-danger"
                                onClick={() => triggerDeleteCategory(cat.id)}
                              >
                                <Trash2 size={12} /> O'chirish
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Questions Tab */}
        {activeTab === 'questions' && (
          <div className="tab-pane animate-fade-in">
            <div className="grid-two-cols">
              {/* Form */}
              <div className="form-card">
                <h2>{editingQuestion ? 'Savolni tahrirlash' : 'Yangi savol qo\'shish'}</h2>
                <form onSubmit={editingQuestion ? handleUpdateQuestion : handleCreateQuestion}>
                  <div className="form-group">
                    <label htmlFor="qCategory">Kategoriya</label>
                    <select
                      id="qCategory"
                      value={editingQuestion ? editingQuestion.categoryId : newQuestionCategoryId}
                      onChange={(e) => editingQuestion
                        ? setEditingQuestion({ ...editingQuestion, categoryId: e.target.value })
                        : setNewQuestionCategoryId(e.target.value)
                      }
                      required
                    >
                      <option value="">-- Kategoriyani tanlang --</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="qText">Savol matni</label>
                    <textarea 
                      id="qText"
                      rows="3"
                      placeholder="Matnni kiriting..."
                      value={editingQuestion ? editingQuestion.questionText : newQuestionText}
                      onChange={(e) => editingQuestion
                        ? setEditingQuestion({ ...editingQuestion, questionText: e.target.value })
                        : setNewQuestionText(e.target.value)
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="qAnswer">Javob namunasi (Model Answer)</label>
                    <textarea 
                      id="qAnswer"
                      rows="6"
                      placeholder="Batafsil javobini kiriting..."
                      value={editingQuestion ? editingQuestion.answerText : newQuestionAnswer}
                      onChange={(e) => editingQuestion
                        ? setEditingQuestion({ ...editingQuestion, answerText: e.target.value })
                        : setNewQuestionAnswer(e.target.value)
                      }
                      required
                    />
                  </div>

                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary">
                      {editingQuestion ? 'Yangilash' : 'Qo\'shish'}
                    </button>
                    {editingQuestion && (
                      <button 
                        type="button" 
                        className="btn btn-secondary"
                        onClick={() => setEditingQuestion(null)}
                      >
                        Bekor qilish
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* List */}
              <div className="list-card">
                <div className="list-header">
                  <h2>Savollar ro'yxati ({filteredQuestions.length})</h2>
                  <div className="filter-group">
                    <label htmlFor="filterCat">Saralash:</label>
                    <select 
                      id="filterCat"
                      value={filterCategoryId}
                      onChange={(e) => handleFilterChange(e.target.value)}
                    >
                      <option value="">Barcha kategoriyalar</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {filteredQuestions.length === 0 ? (
                  <p className="empty-text">Savollar topilmadi.</p>
                ) : (
                  <div className="questions-container">
                    {filteredQuestions.map((q) => (
                      <div className="question-list-item" key={q.id}>
                        <div className="question-meta">
                          <span className="badge-category">
                            {q.Category ? q.Category.name : 'Mavzu'}
                          </span>
                        </div>
                        <h4 className="question-item-text">{q.questionText}</h4>
                        <p className="question-item-answer">
                          <strong>J: </strong>{q.answerText.length > 120 
                            ? `${q.answerText.slice(0, 120)}...` 
                            : q.answerText}
                        </p>
                        <div className="question-item-actions">
                          <button 
                            className="btn btn-xs btn-outline"
                            onClick={() => setEditingQuestion({
                              id: q.id,
                              questionText: q.questionText,
                              answerText: q.answerText,
                              categoryId: q.categoryId
                            })}
                          >
                            <Edit2 size={12} /> Tahrirlash
                          </button>
                          <button 
                            className="btn btn-xs btn-danger"
                            onClick={() => triggerDeleteQuestion(q.id)}
                          >
                            <Trash2 size={12} /> O'chirish
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Delete Confirmation Modal */}
      {deleteModal.isOpen && (
        <div className="modal-overlay" onClick={() => setDeleteModal({ ...deleteModal, isOpen: false })}>
          <div className="delete-card" onClick={(e) => e.stopPropagation()}>
            <div className="delete-card-content">
              <p className="delete-card-heading">{deleteModal.title}</p>
              <p className="delete-card-description">{deleteModal.description}</p>
            </div>
            <div className="delete-card-button-wrapper">
              <button 
                className="delete-card-button secondary" 
                onClick={() => setDeleteModal({ ...deleteModal, isOpen: false })}
              >
                Cancel
              </button>
              <button className="delete-card-button primary" onClick={confirmDelete}>
                Delete
              </button>
            </div>
            <button className="delete-exit-button" onClick={() => setDeleteModal({ ...deleteModal, isOpen: false })}>
              <svg height="16px" viewBox="0 0 384 512">
                <path d="M342.6 150.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192 210.7 86.6 105.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L146.7 256 41.4 361.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192 301.3 297.4 406.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.3 256 342.6 150.6z" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
