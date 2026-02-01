import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';
import { useFormik } from 'formik';
import { passwordValidate } from '../helper/validate';
import { useAuthStore } from '../store/store';
import { verifyPassword, getUser } from '../helper/helper';
import styles from '../styles/Password.module.css'; // Assurez-vous que ce fichier est le bon

export default function Password() {
    const navigate = useNavigate();
    const { setUsername, setEmail, setProfileImage, setRole, setToken } = useAuthStore(state => ({
        setUsername: state.setUsername,
        setEmail: state.setEmail,
        setProfileImage: state.setProfileImage,
        setRole: state.setRole,
        setToken: state.setToken,
    }));
    const { username } = useAuthStore(state => state.auth);

    const formik = useFormik({
        initialValues: {
            password: 'admin@123',
        },
        validate: passwordValidate,
        validateOnBlur: false,
        validateOnChange: false,
        onSubmit: async values => {
            try {
                let loginResponse = await verifyPassword({ username, password: values.password });

                if (loginResponse.data) {
                    let { token, redirectUrl } = loginResponse.data;
                    localStorage.setItem('token', token);

                    let userResponse = await getUser({ username });
                    if (userResponse.error) {
                        toast.error(userResponse.error);
                        return;
                    }

                    let userStatus = userResponse.data.status;
                    let userRole = userResponse.data.role;

                    if (userStatus === 'pending') {
                        toast.error('Account not validated');
                        localStorage.removeItem('token'); // Remove the token if the account is not validated
                        return;
                    }

                    // Set the role and token in the global state
                    setRole(userRole);
                    setToken(token);

                    console.log('Redirecting to:', redirectUrl); // Log the redirect URL

                    // Redirect based on the role
                    navigate(redirectUrl);
                } else {
                    toast.error('Password Not Match!');
                }
            } catch (error) {
                console.error('Login failed:', error);

                if (error.response) {
                    switch (error.response.status) {
                        case 403:
                            toast.error('Account not validated');
                            break;
                        case 401:
                            toast.error('Invalid password');
                            break;
                        case 404:
                            toast.error('User not found');
                            break;
                        default:
                            toast.error(error.response.data.error || 'Login failed');
                            break;
                    }
                } else {
                    toast.error('An unexpected error occurred');
                }
            }
        },
    });

    return (
        <div className="container mx-auto">
            <Toaster position="top-center" reverseOrder={false}></Toaster>
            <div className="flex justify-center items-center h-screen">
                <div className={`${styles.glass} p-10 shadow-lg rounded-lg flex flex-col items-center`}>
                    <div className="title flex flex-col items-center">
                        <h4 className="text-5xl font-bold text-black">Hello {username}</h4>
                        <span className="py-4 text-xl w-2/3 text-center text-gray-500">
                            Please enter your password to continue.
                        </span>
                    </div>
                    <form className="py-1 w-full" onSubmit={formik.handleSubmit}>
                        <div className="textbox flex flex-col items-center gap-6">
                            <input
                                {...formik.getFieldProps('password')}
                                className={styles.textbox}
                                type="password"
                                placeholder="Password"
                            />
                            <button
                                className={`${styles.btn} bg-blue-500 text-white rounded-lg`}
                                type="submit"
                            >
                                Sign In
                            </button>
                        </div>
                        <div className="text-center py-4 w-full">
                            <span className="text-gray-500">
                                Forgot Password?{' '}
                                <Link className="text-blue-600 underline" to="/recovery">
                                    Recover Now
                                </Link>
                            </span>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
