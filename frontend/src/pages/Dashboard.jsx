import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import api from '../services/api'

function Dashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [items, setItems] = useState([])
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [formData, setFormData] = useState({ title: '', description: '', is_completed: false })

  useEffect(() => {
    fetchItems()
    fetchPosts()
  }, [])

  const fetchItems = async () => {
    try {
      const response = await api.get('/api/v1/items')
      setItems(response.data)
    } catch (error) {
      console.error('Error fetching items:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchPosts = async () => {
    try {
      const response = await api.get('/api/v1/api/posts')
      setPosts(response.data)
    } catch (error) {
      console.error('Error fetching posts:', error)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingItem) {
        await api.put(`/api/v1/items/${editingItem.id}`, formData)
      } else {
        await api.post('/api/v1/items', formData)
      }
      setFormData({ title: '', description: '', is_completed: false })
      setShowForm(false)
      setEditingItem(null)
      fetchItems()
    } catch (error) {
      console.error('Error saving item:', error)
      alert('Error saving item')
    }
  }

  const handleEdit = (item) => {
    setEditingItem(item)
    setFormData({
      title: item.title,
      description: item.description || '',
      is_completed: item.is_completed
    })
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await api.delete(`/api/v1/items/${id}`)
        fetchItems()
      } catch (error) {
        console.error('Error deleting item:', error)
        alert('Error deleting item')
      }
    }
  }

  const toggleComplete = async (item) => {
    try {
      await api.put(`/api/v1/items/${item.id}`, { is_completed: !item.is_completed })
      fetchItems()
    } catch (error) {
      console.error('Error updating item:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen text-2xl text-white">
        Loading...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500">
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-5 py-5 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
          <div className="flex items-center gap-4">
            <span className="text-gray-600 font-medium">Welcome, {user?.username}!</span>
            <button
              onClick={handleLogout}
              className="px-5 py-2 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-5 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">My Items</h2>
              <button
                onClick={() => {
                  setShowForm(!showForm)
                  setEditingItem(null)
                  setFormData({ title: '', description: '', is_completed: false })
                }}
                className="px-5 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg font-semibold hover:from-indigo-600 hover:to-purple-700 transform hover:-translate-y-0.5 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                {showForm ? 'Cancel' : 'Add New Item'}
              </button>
            </div>

            {showForm && (
              <form onSubmit={handleSubmit} className="bg-gray-50 p-6 rounded-lg mb-6 space-y-4">
                <input
                  type="text"
                  placeholder="Title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors"
                  required
                />
                <textarea
                  placeholder="Description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows="3"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors resize-none"
                />
                <label className="flex items-center gap-2 text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_completed}
                    onChange={(e) => setFormData({ ...formData, is_completed: e.target.checked })}
                    className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                  />
                  Completed
                </label>
                <button
                  type="submit"
                  className="w-full px-5 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg font-semibold hover:from-indigo-600 hover:to-purple-700 transform hover:-translate-y-0.5 transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  {editingItem ? 'Update' : 'Create'} Item
                </button>
              </form>
            )}

            <div className="space-y-4">
              {items.length === 0 ? (
                <p className="text-center text-gray-500 py-12 text-lg">
                  No items yet. Create your first item!
                </p>
              ) : (
                items.map(item => (
                  <div
                    key={item.id}
                    className={`bg-gray-50 p-6 rounded-lg border-l-4 ${
                      item.is_completed
                        ? 'border-green-500 opacity-75'
                        : 'border-indigo-500'
                    } hover:shadow-lg transition-all duration-200 flex justify-between items-start gap-4`}
                  >
                    <div className="flex-1">
                      <h3
                        className={`text-xl font-semibold mb-2 ${
                          item.is_completed ? 'line-through text-gray-500' : 'text-gray-800'
                        }`}
                      >
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className="text-gray-600 mb-4 leading-relaxed">{item.description}</p>
                      )}
                      <div className="flex items-center gap-6 text-sm">
                        <span className="text-gray-500">
                          {new Date(item.created_at).toLocaleDateString()}
                        </span>
                        <label className="flex items-center gap-2 text-gray-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={item.is_completed}
                            onChange={() => toggleComplete(item)}
                            className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                          />
                          {item.is_completed ? 'Completed' : 'Mark as complete'}
                        </label>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(item)}
                        className="px-4 py-2 bg-indigo-500 text-white rounded-lg text-sm font-medium hover:bg-indigo-600 transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-lg p-6 sticky top-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">External API Posts</h2>
            <div className="space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto">
              {posts.length === 0 ? (
                <p className="text-gray-500">Loading posts...</p>
              ) : (
                posts.map(post => (
                  <div
                    key={post.id}
                    className="bg-gray-50 p-4 rounded-lg border-l-4 border-purple-500"
                  >
                    <h4 className="font-semibold text-gray-800 mb-2 text-sm">{post.title}</h4>
                    <p className="text-gray-600 text-xs leading-relaxed">
                      {post.body.substring(0, 100)}...
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard

