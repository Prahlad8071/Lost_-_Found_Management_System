import { useState, useEffect } from 'react';
import axios from '../api/axios';

const ItemForm = ({ item, onSuccess }) => {
    const [formData, setFormData] = useState({
        ItemName: '',
        Description: '',
        Type: 'Lost',
        Location: '',
        Date: '',
        ContactInfo: ''
    });
    const [error, setError] = useState('');

    useEffect(() => {
        if (item) {
            setFormData({
                ItemName: item.ItemName,
                Description: item.Description,
                Type: item.Type,
                Location: item.Location,
                Date: item.Date ? item.Date.split('T')[0] : '',
                ContactInfo: item.ContactInfo
            });
        }
    }, [item]);

    const handleChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async e => {
        e.preventDefault();
        try {
            if (item) {
                await axios.put(`/items/${item._id}`, formData);
            } else {
                await axios.post('/items', formData);
            }
            onSuccess();
        } catch (err) {
            setError(err.response?.data?.msg || 'Failed to save item');
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <h4 className="mb-3">{item ? 'Edit Item' : 'New Item Profile'}</h4>
            {error && <div className="alert alert-danger">{error}</div>}
            <div className="row">
                <div className="col-md-6 mb-3">
                    <label>Item Name</label>
                    <input type="text" name="ItemName" value={formData.ItemName} className="form-control" onChange={handleChange} required />
                </div>
                <div className="col-md-6 mb-3">
                    <label>Type</label>
                    <select name="Type" value={formData.Type} className="form-select" onChange={handleChange}>
                        <option value="Lost">Lost</option>
                        <option value="Found">Found</option>
                    </select>
                </div>
                <div className="col-md-12 mb-3">
                    <label>Description</label>
                    <textarea name="Description" value={formData.Description} className="form-control" onChange={handleChange} required />
                </div>
                <div className="col-md-4 mb-3">
                    <label>Location</label>
                    <input type="text" name="Location" value={formData.Location} className="form-control" onChange={handleChange} required />
                </div>
                <div className="col-md-4 mb-3">
                    <label>Date</label>
                    <input type="date" name="Date" value={formData.Date} className="form-control" onChange={handleChange} required />
                </div>
                <div className="col-md-4 mb-3">
                    <label>Contact Info</label>
                    <input type="text" name="ContactInfo" value={formData.ContactInfo} className="form-control" onChange={handleChange} required />
                </div>
            </div>
            <button type="submit" className="btn btn-primary">{item ? 'Update Item' : 'Report Item'}</button>
        </form>
    );
};

export default ItemForm;
