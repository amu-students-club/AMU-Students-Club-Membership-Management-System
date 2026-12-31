/**
 * AMU Students Club Membership Management System
 * Shared Vanilla JavaScript Foundation
 */

'use strict';

const App = {
    /**
     * Initialize shared UI interactions once the DOM is ready.
     */
    init() {
        this.initMobileSidebar();
        this.initUserInitials();
        this.initPasswordToggles();
    },

    /**
     * Toggle password field visibility for buttons with [data-password-toggle].
     */
    initPasswordToggles() {
        const toggleButtons = document.querySelectorAll('[data-password-toggle]');
        if (!toggleButtons.length) {
            return;
        }

        toggleButtons.forEach((button) => {
            const targetId = button.getAttribute('data-password-toggle');
            const input = targetId ? document.getElementById(targetId) : null;
            if (!input) {
                return;
            }

            button.addEventListener('click', () => {
                const isHidden = input.type === 'password';
                input.type = isHidden ? 'text' : 'password';
                button.setAttribute('aria-pressed', String(isHidden));
                button.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');

                const icon = button.querySelector('i');
                if (icon) {
                    icon.classList.toggle('bi-eye', !isHidden);
                    icon.classList.toggle('bi-eye-slash', isHidden);
                }
            });
        });
    },

    /**
     * Compute 2-letter avatar initials from [data-user-name] when present.
     */
    initUserInitials() {
        const avatars = document.querySelectorAll('.app-user-avatar[data-user-name]');
        avatars.forEach((avatar) => {
            const fullName = (avatar.getAttribute('data-user-name') || '').trim();
            if (!fullName) {
                return;
            }
            const parts = fullName.split(/\s+/).filter(Boolean);
            const initials = parts.length >= 2
                ? (parts[0][0] + parts[1][0]).toUpperCase()
                : fullName.slice(0, 2).toUpperCase();
            if (initials) {
                avatar.textContent = initials;
            }
        });
    },

    /**
     * Manage mobile/tablet sidebar drawer state and accessibility attributes.
     */
    initMobileSidebar() {
        const sidebar = document.getElementById('appSidebar');
        const toggleBtn = document.getElementById('sidebarToggleBtn');
        const closeBtn = document.getElementById('sidebarCloseBtn');
        const backdrop = document.getElementById('sidebarBackdrop');

        if (!sidebar || !toggleBtn) {
            return;
        }

        const openSidebar = () => {
            sidebar.classList.add('is-open');
            if (backdrop) {
                backdrop.classList.add('is-visible');
            }
            toggleBtn.setAttribute('aria-expanded', 'true');
            document.body.classList.add('sidebar-open');
            if (closeBtn) {
                closeBtn.focus();
            }
        };

        const closeSidebar = (restoreFocus = false) => {
            sidebar.classList.remove('is-open');
            if (backdrop) {
                backdrop.classList.remove('is-visible');
            }
            toggleBtn.setAttribute('aria-expanded', 'false');
            document.body.classList.remove('sidebar-open');
            if (restoreFocus) {
                toggleBtn.focus();
            }
        };

        toggleBtn.addEventListener('click', () => {
            if (sidebar.classList.contains('is-open')) {
                closeSidebar();
            } else {
                openSidebar();
            }
        });

        if (closeBtn) {
            closeBtn.addEventListener('click', () => closeSidebar(true));
        }

        if (backdrop) {
            backdrop.addEventListener('click', () => closeSidebar(true));
        }

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && sidebar.classList.contains('is-open')) {
                closeSidebar(true);
            }
        });

        const desktopMedia = window.matchMedia('(min-width: 992px)');
        const handleMediaChange = (event) => {
            if (event.matches && sidebar.classList.contains('is-open')) {
                closeSidebar(false);
            }
        };

        if (typeof desktopMedia.addEventListener === 'function') {
            desktopMedia.addEventListener('change', handleMediaChange);
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
