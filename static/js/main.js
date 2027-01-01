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
        this.initPasswordMatch();
        this.initIdPhotoValidation();
        this.initClubSearch();
        this.initCharCounters();
    },

    /**
     * Live character counter and min/max feedback for textareas with [data-char-count-target].
     */
    initCharCounters() {
        const counters = document.querySelectorAll('[data-char-count-target]');
        if (!counters.length) {
            return;
        }

        counters.forEach((counter) => {
            const targetId = counter.getAttribute('data-char-count-target');
            const field = targetId ? document.getElementById(targetId) : null;
            if (!field) {
                return;
            }

            const minLen = Number(field.getAttribute('minlength')) || 0;
            const maxLen = Number(field.getAttribute('maxlength')) || 500;
            const errorBox = document.getElementById(`${targetId}_client_error`);
            const serverErrorBox = document.getElementById(`${targetId}_error`);

            const showClientError = (message) => {
                field.classList.add('is-invalid');
                field.setAttribute('aria-invalid', 'true');
                if (errorBox) {
                    errorBox.textContent = message;
                    errorBox.classList.remove('d-none');
                    errorBox.classList.add('d-block');
                }
            };

            const clearClientError = () => {
                if (errorBox) {
                    errorBox.textContent = '';
                    errorBox.classList.remove('d-block');
                    errorBox.classList.add('d-none');
                }
                if (!serverErrorBox) {
                    field.classList.remove('is-invalid');
                    field.removeAttribute('aria-invalid');
                }
            };

            const getValidationMessage = () => {
                const length = field.value.length;
                if (field.validity.valueMissing || length === 0) {
                    return 'Please enter a motivation statement.';
                }
                if (field.validity.tooShort || (minLen > 0 && length < minLen)) {
                    return `Please write at least ${minLen} characters (currently ${length}).`;
                }
                if (field.validity.tooLong || length > maxLen) {
                    return `Motivation must not exceed ${maxLen} characters.`;
                }
                return '';
            };

            const updateCounter = () => {
                counter.textContent = `${field.value.length} / ${maxLen}`;
                if (field.validity.valid) {
                    clearClientError();
                }
            };

            updateCounter();

            field.addEventListener('input', updateCounter);

            field.addEventListener('blur', () => {
                if (field.value.length > 0 && field.value.length < minLen) {
                    showClientError(getValidationMessage());
                }
            });

            field.addEventListener('invalid', () => {
                const message = getValidationMessage();
                if (message) {
                    showClientError(message);
                }
            });
        });
    },

    /**
     * Filter club cards by name on the Discover Clubs page.
     */
    initClubSearch() {
        const searchInput = document.querySelector('[data-club-search]');
        const cards = Array.from(document.querySelectorAll('[data-club-card]'));
        const noResults = document.getElementById('clubsNoResults');
        const clearButtons = document.querySelectorAll('[data-club-search-clear]');
        const inlineClearBtn = document.getElementById('clubSearchClearBtn');

        if (!searchInput) {
            return;
        }

        const filterClubs = () => {
            const query = searchInput.value.trim().toLowerCase();
            let visibleCount = 0;

            cards.forEach((card) => {
                const name = (card.getAttribute('data-club-name') || '').toLowerCase();
                const matches = !query || name.includes(query);
                card.classList.toggle('d-none', !matches);
                if (matches) {
                    visibleCount += 1;
                }
            });

            if (inlineClearBtn) {
                inlineClearBtn.classList.toggle('d-none', query.length === 0);
            }

            if (noResults) {
                const showNoResults = cards.length > 0 && visibleCount === 0;
                noResults.classList.toggle('d-none', !showNoResults);
            }
        };

        searchInput.addEventListener('input', filterClubs);

        clearButtons.forEach((button) => {
            button.addEventListener('click', () => {
                searchInput.value = '';
                filterClubs();
                searchInput.focus();
            });
        });
    },

    /**
     * Validate password confirmation on registration forms.
     */
    initPasswordMatch() {
        const form = document.querySelector('form[data-register-form]');
        if (!form) {
            return;
        }

        const password = document.getElementById('id_password');
        const confirm = document.getElementById('id_confirm');
        const matchError = document.getElementById('id_confirm_match_error');

        if (!password || !confirm) {
            return;
        }

        const checkMatch = (showWhenEmpty = false) => {
            const val1 = password.value;
            const val2 = confirm.value;
            const hasMismatch = (val2.length > 0 || showWhenEmpty) && val1 !== val2;

            if (hasMismatch) {
                confirm.setCustomValidity('Passwords must match.');
                confirm.classList.add('is-invalid');
                confirm.setAttribute('aria-invalid', 'true');
                if (matchError) {
                    matchError.classList.remove('d-none');
                    matchError.classList.add('d-block');
                }
                return false;
            }

            confirm.setCustomValidity('');
            confirm.classList.remove('is-invalid');
            confirm.removeAttribute('aria-invalid');
            if (matchError) {
                matchError.classList.remove('d-block');
                matchError.classList.add('d-none');
            }
            return true;
        };

        password.addEventListener('input', () => {
            if (confirm.value.length > 0) {
                checkMatch(false);
            }
        });

        confirm.addEventListener('input', () => checkMatch(false));

        form.addEventListener('submit', (event) => {
            if (!checkMatch(true)) {
                event.preventDefault();
                confirm.focus();
            }
        });
    },

    /**
     * Provide client-side file type and size feedback for student ID photo uploads.
     */
    initIdPhotoValidation() {
        const fileInput = document.getElementById('id_id_photo');
        const errorBox = document.getElementById('id_id_photo_client_error');

        if (!fileInput) {
            return;
        }

        const maxBytes = Number(fileInput.getAttribute('data-max-size-bytes')) || 2 * 1024 * 1024;
        const allowedMimeTypes = ['image/jpeg', 'image/png'];
        const allowedExtensions = ['.jpg', '.jpeg', '.png'];

        const setFileError = (message) => {
            fileInput.setCustomValidity(message || '');
            if (message) {
                fileInput.classList.add('is-invalid');
                fileInput.setAttribute('aria-invalid', 'true');
                if (errorBox) {
                    errorBox.textContent = message;
                    errorBox.classList.remove('d-none');
                    errorBox.classList.add('d-block');
                }
            } else {
                fileInput.classList.remove('is-invalid');
                fileInput.removeAttribute('aria-invalid');
                if (errorBox) {
                    errorBox.textContent = '';
                    errorBox.classList.remove('d-block');
                    errorBox.classList.add('d-none');
                }
            }
        };

        fileInput.addEventListener('change', () => {
            const file = fileInput.files && fileInput.files[0];
            if (!file) {
                setFileError('');
                return;
            }

            const lowerName = file.name.toLowerCase();
            const validExtension = allowedExtensions.some((ext) => lowerName.endsWith(ext));
            const validMime = !file.type || allowedMimeTypes.includes(file.type);

            if (!validExtension || !validMime) {
                setFileError('Please select a JPG or PNG image file.');
                return;
            }

            if (file.size > maxBytes) {
                setFileError('The selected file exceeds the 2 MB maximum size limit.');
                return;
            }

            setFileError('');
        });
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
