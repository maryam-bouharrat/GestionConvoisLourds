import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import avatar from '../assets/profile.png';
import { Toaster } from 'react-hot-toast';
import { useFormik } from 'formik';
import { usernameValidate } from '../helper/validate';
import { useAuthStore } from '../store/store';
import styles from '../styles/Username.module.css';

export default function Username() {
  const navigate = useNavigate();
  const setUsername = useAuthStore(state => state.setUsername);

  const formik = useFormik({
    initialValues: {
      username: 'example123',
    },
    validate: usernameValidate,
    validateOnBlur: false,
    validateOnChange: false,
    onSubmit: async values => {
      setUsername(values.username);
      navigate('/password');
    },
  });

  return (
    <div className="container mx-auto">

      <Toaster position="top-center" reverseOrder={false}></Toaster>

      <div className="flex justify-center items-center h-screen">
        <div className={`${styles.glass} p-10 shadow-lg rounded-lg flex flex-col items-center`}>

          <div className="title flex flex-col items-center">
            <h4 className="text-5xl font-bold text-black">Hello Again!</h4>
            <span className="py-4 text-xl w-2/3 text-center text-gray-500">
              Explore More by connecting with us.
            </span>
          </div>

          <form className="py-1 w-full" onSubmit={formik.handleSubmit}>
            <div className="profile flex justify-center py-4">
              <img src={avatar} className={styles.profile_img} alt="avatar" />
            </div>

            <div className="textbox flex flex-col items-center gap-6">
              <input
                {...formik.getFieldProps('username')}
                className={`${styles.textbox} border-2 border-blue-400 rounded-lg`}
                type="text"
                placeholder="Username"
              />
              <button
                className={`${styles.btn} bg-blue-500 text-white rounded-lg p-2 transition duration-300`}
                type="submit"
              >
                Let's Go
              </button>
            </div>

          </form>

          <div className="text-center py-4 w-full">
            <span className="text-gray-500">
              Not a Member?{' '}
              <Link className="text-blue-600 underline" to="/register">
                Register Now
              </Link>
            </span>
          </div>

        </div>
      </div>
    </div>
  );
}
