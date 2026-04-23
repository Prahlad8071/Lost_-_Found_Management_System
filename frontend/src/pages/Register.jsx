import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from '../api/axios';

const Register = () => {
    const [formData, setFormData] = useState({ Name: '', Email: '', Password: '' });
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async e => {
        e.preventDefault();
        try {
            await axios.post('/register', formData);
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.msg || 'Registration failed');
        }
    };

    return (
        <div className="row justify-content-center mt-5 animate-fade-in">
            <div className="col-md-6">
                <div className="card shadow-sm">
                    <div className="card-body">
                        <h3 className="card-title text-center mb-4">Register</h3>
                        {error && <div className="alert alert-danger">{error}</div>}
                        <form onSubmit={handleSubmit}>
                            <div className="mb-3">
                                <label>Name</label>
                                <input type="text" name="Name" className="form-control" onChange={handleChange} required />
                            </div>
                            <div className="mb-3">
                                <label>Email</label>
                                <input type="email" name="Email" className="form-control" onChange={handleChange} required />
                            </div>
                            <div className="mb-3">
                                <label>Password</label>
                                <input type="password" name="Password" className="form-control" onChange={handleChange} required />
                            </div>
                            <button type="submit" className="btn btn-primary w-100">Register</button>
                        </form>
                        <div className="mt-3 text-center">
                            Already have an account? <Link to="/login">Login</Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
