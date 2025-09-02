import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase/firebase';

const Dashboard = () => {
    const { currentUser, loading } = useAuth();
    const navigate = useNavigate();
    const [tasks, setTasks] = useState([]);

    useEffect(() => {
        if (!loading && !currentUser) {
            navigate('/login');
        } else if (currentUser) {
            fetchTasks();
        }
    }, [currentUser, loading, navigate]);

    const fetchTasks = async () => {
        try {
            const token = await currentUser.getIdToken();
            const res = await axios.get('http://localhost:5000/api/tasks', {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            setTasks(res.data);
        } catch (err) {
            console.error('Error fetching tasks:', err);
        }
    };

    const handleDelete = async (id) => {
        try {
            const token = await currentUser.getIdToken();
            await axios.delete(`http://localhost:5000/api/tasks/${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            fetchTasks();
        } catch (err) {
            console.error('Error deleting task:', err);
        }
    };

    const handleLogout = async () => {
        await signOut(auth);
        navigate('/login');
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div>
            <h2>Dashboard</h2>
            <button onClick={handleLogout}>Logout</button>
            {tasks.map(task => (
                <div key={task._id} style={{ border: '1px solid #ccc', margin: '10px', padding: '10px' }}>
                    <h3>{task.title}</h3>
                    <p>{task.description}</p>
                    {currentUser.role === 'admin' && (
                        <button onClick={() => handleDelete(task._id)}>Delete</button>
                    )}
                </div>
            ))}
        </div>
    );
};

export default Dashboard;