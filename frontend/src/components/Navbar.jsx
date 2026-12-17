import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate, useLocation} from 'react-router-dom';

import {
  getNotifications,
  getListItems,
  markNotificationRead,
} from '../services/api';

function NotificationBell({ isAdmin }) {
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationError, setNotificationError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    async function loadNotifications() {
      try {
        const response = await getNotifications();

        if (active) {
          setNotifications(getListItems(response));
          setNotificationError('');
        }
      } catch (error) {
        console.error('Notification loading failed:', error);

        if (active) {
          setNotificationError(
            error.response?.data?.detail ||
            error.message ||
            'Unable to load notifications.'
          );
        }
      }
    }

    loadNotifications();

    const interval = setInterval(loadNotifications, 30000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const unreadCount = notifications.filter(
    (item) => !item.is_read
  ).length;

  async function openNotification(notification) {
    try {
      if (!notification.is_read) {
        await markNotificationRead(notification.id);

        setNotifications((previous) =>
          previous.map((item) =>
            item.id === notification.id
              ? { ...item, is_read: true }
              : item
          )
        );
      }
    } catch (error) {
      console.error('Mark notification read failed:', error);
    }

    setShowNotifications(false);
    navigate(isAdmin ? '/admin/applicants' : '/company/applicants');
  }

  return (
    <div className="position-relative">
      <button
        className="btn btn-light position-relative"
        type="button"
        aria-label="Notifications"
        onClick={() => setShowNotifications(!showNotifications)}
      >
        <i className="bi bi-bell fs-5" />

        {unreadCount > 0 && (
          <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
            {unreadCount}
          </span>
        )}
      </button>

      {showNotifications && (
        <div
          className="position-absolute end-0 bg-white border rounded shadow p-3 mt-2"
          style={{
            width: '320px',
            zIndex: 1050,
            maxHeight: '400px',
            overflowY: 'auto',
          }}
        >
          <h6 className="fw-bold mb-3">Notifications</h6>

          {notificationError && (
            <p className="text-danger small">
              {notificationError}
            </p>
          )}

          {notifications.length === 0 && !notificationError ? (
            <p className="text-muted small">
              No notifications yet.
            </p>
          ) : (
            notifications.map((notification) => (
              <button
                key={notification.id}
                type="button"
                className="d-block w-100 text-start border-0 rounded p-2 mb-2 bg-light"
                onClick={() => openNotification(notification)}
              >
                <div className="small fw-semibold">
                  {notification.message}
                </div>

                {!notification.is_read && (
                  <span className="badge bg-primary">New</span>
                )}
              </button>
            ))
          )}

          <button
            className="btn btn-outline-primary btn-sm w-100 mt-2"
            type="button"
            onClick={() => {
              setShowNotifications(false);
              navigate(isAdmin ? '/admin/applicants' : '/company/applicants');
            }}
          >
            View Applicants
          </button>
        </div>
      )}
    </div>
  );
}


export default function Navbar({ user, onLogout }) {
  const [expanded, setExpanded] = useState(false);
  const location = useLocation();

  // Identify account type
  const isAdmin =
    user?.is_admin === true ||
    user?.role === 'admin';

  const isCompany =
    !isAdmin && (
      user?.is_company === true ||
      user?.role === 'company' ||
      user?.user_type === 'company' ||
      user?.account_type === 'company' ||
      Boolean(user?.company_profile)
    );

  const showAdminBell =
    isAdmin && location.pathname.startsWith('/admin');

  function closeMenu() {
    setExpanded(false);
  }

  const jobSeekerLinks = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/applications', label: 'My Applications' },
    { to: '/profile', label: 'Profile' },
  ];

  const companyLinks = [
    { to: '/company-dashboard', label: 'Company Dashboard' },
    { to: '/company/post-job', label: 'Post Job' },
    { to: '/company/my-jobs', label: 'My Jobs' },
    { to: '/company/applicants', label: 'Applicants' },
    { to: '/company/profile', label: 'Company Profile' },
  ];

  const activeLinks = user
  ? isAdmin
    ? []
    : isCompany
      ? companyLinks
      : jobSeekerLinks
  : [];

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom sticky-top">
      <div className="container">
        <Link
          className="navbar-brand fw-bold text-primary d-flex align-items-center gap-2"
          to="/"
          onClick={closeMenu}
        >
          <span className="brand-mark">
            <i className="bi bi-briefcase-fill" />
          </span>
          JobConnect
        </Link>

        <button
          aria-controls="jobconnect-navbar"
          aria-expanded={expanded}
          aria-label="Toggle navigation"
          className="navbar-toggler"
          onClick={() => setExpanded(!expanded)}
          type="button"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div
          className={`collapse navbar-collapse ${
            expanded ? 'show' : ''
          }`}
          id="jobconnect-navbar"
        >
          <div className="navbar-nav mx-auto gap-lg-2">
            <NavLink
              to="/"
              end
              onClick={closeMenu}
              className={({ isActive }) =>
                `nav-link px-lg-3 ${
                  isActive ? 'active fw-semibold text-primary' : ''
                }`
              }
            >
              Home
            </NavLink>

            <NavLink
              to="/jobs"
              onClick={closeMenu}
              className={({ isActive }) =>
                `nav-link px-lg-3 ${
                  isActive ? 'active fw-semibold text-primary' : ''
                }`
              }
            >
              Jobs
            </NavLink>

            {activeLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={closeMenu}
                className={({ isActive }) =>
                  `nav-link px-lg-3 ${
                    isActive ? 'active fw-semibold text-primary' : ''
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            {isAdmin && (
              <NavLink
                to="/admin/applicants"
                onClick={closeMenu}
                className={({ isActive }) =>
                  `nav-link px-lg-3 ${
                    isActive ? 'active fw-semibold text-primary' : ''
                  }`
                }
              >
                Admin Applicants
              </NavLink>
            )}
          </div>

          <div className="d-flex flex-column flex-lg-row align-items-lg-center gap-2 py-3 py-lg-0">
            {user ? (
              <>
                {(isCompany || showAdminBell) && (
                <NotificationBell isAdmin={isAdmin} />
                )}
                <span className="navbar-text me-lg-2">
                  Hi, {user.username || user.email}
                </span>

                <button
                  className="btn btn-outline-primary btn-sm px-3"
                  onClick={() => {
                    closeMenu();
                    onLogout();
                  }}
                  type="button"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  className="btn btn-link text-decoration-none"
                  onClick={closeMenu}
                  to="/login"
                >
                  Log in
                </Link>

                <Link
                  className="btn btn-primary px-4"
                  onClick={closeMenu}
                  to="/register"
                >
                  Create account
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
