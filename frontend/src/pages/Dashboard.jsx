import { useState, useEffect } from 'react';
import axios from '../api/axios';
import ItemForm from '../components/ItemForm';

const Dashboard = () => {
    const [items, setItems] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [error, setError] = useState('');
    const user = JSON.parse(localStorage.getItem('user'));

    const fetchItems = async () => {
        try {
            const res = await axios.get('/items');
            setItems(res.data);
            setError('');
        } catch (err) {
            setError('Failed to load items');
        }
    };

    useEffect(() => {
        fetchItems();
    }, []);

    const handleSearch = async (e) => {
        e.preventDefault();
        try {
            if (!searchQuery) {
                fetchItems();
                return;
            }
            const res = await axios.get(`/items/search?name=${searchQuery}`);
            setItems(res.data);
            setError('');
        } catch (err) {
            setError('Search failed');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this item?')) return;
        try {
            await axios.delete(`/items/${id}`);
            fetchItems();
        } catch (err) {
            setError('Failed to delete item: Unauthorized');
        }
    };

    const handleEdit = (item) => {
        setEditingItem(item);
        setShowForm(true);
    };

    return (
        <div className="animate-fade-in">
            <h2 className="mb-4">Dashboard</h2>
            {error && <div className="alert alert-danger">{error}</div>}
            
            <div className="d-flex justify-content-between mb-4">
                <button className="btn btn-success" onClick={() => { setEditingItem(null); setShowForm(!showForm); }}>
                    {showForm ? 'Close Form' : 'Report New Item'}
                </button>
                <form className="d-flex" onSubmit={handleSearch}>
                    <input 
                        type="text" 
                        className="form-control me-2" 
                        placeholder="Search by Item Name..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)} 
                    />
                    <button className="btn btn-outline-primary" type="submit">Search</button>
                </form>
            </div>

            {showForm && (
                <div className="card mb-4 p-3 shadow-sm border-success">
                    <ItemForm 
                        item={editingItem} 
                        onSuccess={() => { setShowForm(false); fetchItems(); setEditingItem(null); }} 
                    />
                </div>
            )}

            <div className="row">
                {items.length === 0 && <p className="text-muted">No items found.</p>}
                {items.map((item, idx) => (
                    <div className="col-md-4 mb-4 animate-slide-up" key={item._id} style={{ animationDelay: `${idx * 0.1}s` }}>
                        <div className="card shadow-sm h-100 border-0 shadow">
                            <div className="card-header border-bottom-0 bg-transparent pt-3 d-flex justify-content-between align-items-center">
                                <span className={`fw-bold ${item.Type === 'Lost' ? 'item-badge-lost' : 'item-badge-found'}`}>{item.Type}</span>
                                <span className="small text-muted fw-bold">{new Date(item.Date).toLocaleDateString()}</span>
                            </div>
                            <div className="card-body">
                                <h5 className="card-title">{item.ItemName}</h5>
                                <p className="card-text">{item.Description}</p>
                                <p className="card-text mb-1"><small className="text-muted"><strong>Location:</strong> {item.Location}</small></p>
                                <p className="card-text"><small className="text-muted"><strong>Contact:</strong> {item.ContactInfo}</small></p>
                            </div>
                            {user && user.id === item.userId && (
                                <div className="card-footer bg-white border-top-0 d-flex gap-2 justify-content-end">
                                    <button className="btn btn-sm btn-outline-secondary" onClick={() => handleEdit(item)}>Edit</button>
                                    <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(item._id)}>Delete</button>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Dashboard;
