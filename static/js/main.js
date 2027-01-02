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
        this.initClubPlainTextLists();
        this.initCharCounters();
        this.initApplicationReview();
        this.initClubMembersFilter();
        this.initManageEvents();
        this.initEventForm();
        this.initAttendanceManagement();
        this.initManageAnnouncements();
        this.initAnnouncementForm();
        this.initManageClubs();
        this.initClubForm();
        this.initClubOfficers();
        this.initManagePrograms();
        this.initLibraryManagement();
        this.initLibraryCatalogue();
        this.initClubGallery();
        this.initClubReports();
        this.initExecutiveDashboard();
        this.initNotifications();
        this.initRegistrationVerifications();
        this.initUserManagement();
        this.initAuditLog();
        this.initAccountStatus();
        this.initPasswordChange();
        this.initProfileEdit();
        this.initOfficerRequests();
        this.initApplicationWithdrawal();
        this.initDirectMemberRegistration();
        this.initMemberRemoval();
    },

    /**
     * Handle FR-19 club member removal confirmation modal with required non-whitespace reason,
     * same-origin URL validation, and duplicate-submission prevention.
     */
    initMemberRemoval() {
        const modal = document.getElementById('removeMemberModal');
        const form = document.getElementById('removeMemberForm');
        const nameEl = document.getElementById('removeMemberName');
        const uidEl = document.getElementById('removeMemberUid');
        const reasonInput = document.getElementById('id_remove_member_reason');
        const reasonError = document.getElementById('id_remove_member_reason_client_error');
        const submitBtn = document.getElementById('removeMemberSubmit');
        const removeButtons = document.querySelectorAll('[data-remove-member-btn]');

        if (!modal || !form || !submitBtn) {
            return;
        }

        const isValidSameOriginUrl = (rawUrl) => {
            if (!rawUrl) {
                return false;
            }
            const trimmed = rawUrl.trim();
            if (!trimmed || trimmed === '#' || trimmed.startsWith('#') || trimmed.startsWith('//')) {
                return false;
            }
            try {
                const parsed = new URL(trimmed, window.location.href);
                if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
                    return false;
                }
                return parsed.origin === window.location.origin;
            } catch (err) {
                return false;
            }
        };

        const clearReasonError = () => {
            if (reasonInput) {
                reasonInput.classList.remove('is-invalid');
                reasonInput.removeAttribute('aria-invalid');
            }
            if (reasonError) {
                reasonError.textContent = '';
                reasonError.classList.remove('d-block');
                reasonError.classList.add('d-none');
            }
        };

        const resetModal = () => {
            form.setAttribute('action', '');
            form.removeAttribute('aria-busy');
            submitBtn.disabled = true;
            if (nameEl) {
                nameEl.textContent = 'this member';
            }
            if (uidEl) {
                uidEl.textContent = 'ID';
            }
            if (reasonInput) {
                reasonInput.value = '';
            }
            clearReasonError();
        };

        let isSubmitting = false;
        resetModal();

        removeButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const url = btn.getAttribute('data-remove-url') || '';
                const memberName = (btn.getAttribute('data-member-name') || '').trim() || 'this member';
                const memberUid = (btn.getAttribute('data-member-uid') || '').trim() || 'Not provided';

                if (isValidSameOriginUrl(url)) {
                    form.setAttribute('action', url.trim());
                    submitBtn.disabled = false;
                    if (nameEl) {
                        nameEl.textContent = memberName;
                    }
                    if (uidEl) {
                        uidEl.textContent = memberUid;
                    }
                } else {
                    resetModal();
                }
            });
        });

        if (reasonInput) {
            reasonInput.addEventListener('input', () => {
                if (reasonInput.value.trim()) {
                    clearReasonError();
                }
            });
        }

        form.addEventListener('submit', (event) => {
            const actionUrl = form.getAttribute('action') || '';
            if (isSubmitting || submitBtn.disabled || !isValidSameOriginUrl(actionUrl)) {
                event.preventDefault();
                return;
            }
            if (reasonInput && !reasonInput.value.trim()) {
                event.preventDefault();
                reasonInput.classList.add('is-invalid');
                reasonInput.setAttribute('aria-invalid', 'true');
                if (reasonError) {
                    reasonError.textContent = 'Please provide a reason for removing this member.';
                    reasonError.classList.remove('d-none');
                    reasonError.classList.add('d-block');
                }
                reasonInput.focus();
                return;
            }
            isSubmitting = true;
            form.setAttribute('aria-busy', 'true');
            window.setTimeout(() => {
                submitBtn.disabled = true;
            }, 0);
        });

        modal.addEventListener('hidden.bs.modal', () => {
            isSubmitting = false;
            resetModal();
        });
    },

    /**
     * Validate University ID format and prevent duplicate submissions
     * for FR-18 direct registration of a verified student.
     */
    initDirectMemberRegistration() {
        const form = document.querySelector('[data-register-member-form]');
        if (!form) {
            return;
        }

        const uidInput = form.querySelector('input[name="university_id"]');
        const clientError = document.getElementById('id_direct_university_id_client_error');
        const submitBtn = form.querySelector('[data-register-member-submit]');
        const uidPattern = /^[A-Z]{3}\/\d{4}\/\d{2}$/;
        let isSubmitting = false;

        const clearError = () => {
            if (uidInput) {
                uidInput.classList.remove('is-invalid');
                uidInput.removeAttribute('aria-invalid');
            }
            if (clientError) {
                clientError.textContent = '';
                clientError.classList.remove('d-block');
                clientError.classList.add('d-none');
            }
        };

        if (uidInput) {
            uidInput.addEventListener('input', () => {
                if (uidPattern.test(uidInput.value.trim().toUpperCase())) {
                    clearError();
                }
            });
        }

        form.addEventListener('submit', (event) => {
            if (isSubmitting) {
                event.preventDefault();
                return;
            }

            if (uidInput) {
                const normalized = uidInput.value.trim().toUpperCase();
                uidInput.value = normalized;
                if (!uidPattern.test(normalized)) {
                    event.preventDefault();
                    uidInput.classList.add('is-invalid');
                    uidInput.setAttribute('aria-invalid', 'true');
                    if (clientError) {
                        clientError.textContent = 'Enter a valid University ID in the format NSR/1879/17.';
                        clientError.classList.remove('d-none');
                        clientError.classList.add('d-block');
                    }
                    uidInput.focus();
                    return;
                }
            }

            if (!form.checkValidity()) {
                event.preventDefault();
                return;
            }

            isSubmitting = true;
            form.setAttribute('aria-busy', 'true');
            if (submitBtn) {
                window.setTimeout(() => {
                    submitBtn.disabled = true;
                    submitBtn.textContent = 'Registering...';
                }, 0);
            }
        });
    },

    /**
     * Handle pending membership application withdrawal confirmation modal
     * with same-origin URL validation and duplicate-submission protection.
     */
    initApplicationWithdrawal() {
        const modal = document.getElementById('withdrawApplicationModal');
        const form = document.getElementById('withdrawApplicationForm');
        const clubNameEl = document.getElementById('withdrawApplicationClubName');
        const submitBtn = document.getElementById('withdrawApplicationSubmit');
        const withdrawButtons = document.querySelectorAll('[data-withdraw-btn]');
        const defaultClubName = 'this club';

        if (!modal || !form || !submitBtn) {
            return;
        }

        const isValidSameOriginUrl = (rawUrl) => {
            if (!rawUrl) {
                return false;
            }
            const trimmed = rawUrl.trim();
            if (!trimmed || trimmed === '#' || trimmed.startsWith('#') || trimmed.startsWith('//')) {
                return false;
            }
            try {
                const parsed = new URL(trimmed, window.location.href);
                if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
                    return false;
                }
                return parsed.origin === window.location.origin;
            } catch (err) {
                return false;
            }
        };

        const resetModal = () => {
            form.setAttribute('action', '');
            form.removeAttribute('aria-busy');
            submitBtn.disabled = true;
            if (clubNameEl) {
                clubNameEl.textContent = defaultClubName;
            }
        };

        let isSubmitting = false;
        resetModal();

        withdrawButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const url = btn.getAttribute('data-withdraw-url') || '';
                const clubName = (btn.getAttribute('data-club-name') || '').trim() || defaultClubName;

                if (isValidSameOriginUrl(url)) {
                    form.setAttribute('action', url.trim());
                    submitBtn.disabled = false;
                    if (clubNameEl) {
                        clubNameEl.textContent = clubName;
                    }
                } else {
                    resetModal();
                }
            });
        });

        form.addEventListener('submit', (event) => {
            const actionUrl = form.getAttribute('action') || '';
            if (isSubmitting || submitBtn.disabled || !isValidSameOriginUrl(actionUrl)) {
                event.preventDefault();
                return;
            }
            isSubmitting = true;
            form.setAttribute('aria-busy', 'true');
            window.setTimeout(() => {
                submitBtn.disabled = true;
            }, 0);
        });

        modal.addEventListener('hidden.bs.modal', () => {
            isSubmitting = false;
            resetModal();
        });
    },

    /**
     * Filter officer requests, prevent duplicate request submissions,
     * and handle Club Admin approve/decline confirmation modal.
     */
    initOfficerRequests() {
        const searchInput = document.querySelector('[data-officer-req-search]');
        const statusSelect = document.querySelector('[data-officer-req-status]');
        const clearButtons = document.querySelectorAll('[data-officer-req-clear]');
        const items = Array.from(document.querySelectorAll('[data-officer-req-item]'));
        const noResults = document.getElementById('officerReqNoResults');
        const countEl = document.getElementById('officerReqResultCount');

        if ((searchInput || statusSelect) && items.length) {
            const filterRequests = () => {
                const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
                const status = statusSelect ? statusSelect.value.toLowerCase() : 'all';
                const total = items.length;
                let visibleCount = 0;

                items.forEach((item) => {
                    const name = (item.getAttribute('data-req-student') || '').toLowerCase();
                    const uid = (item.getAttribute('data-req-uid') || '').toLowerCase();
                    const itemStatus = (item.getAttribute('data-req-status') || '').toLowerCase();

                    const matchesQuery = !query || name.includes(query) || uid.includes(query);
                    const matchesStatus = status === 'all' || itemStatus === status;
                    const visible = matchesQuery && matchesStatus;

                    item.classList.toggle('d-none', !visible);
                    if (visible) {
                        visibleCount += 1;
                    }
                });

                if (countEl) {
                    const noun = total === 1 ? 'request' : 'requests';
                    countEl.textContent = visibleCount === total
                        ? `Showing ${total} ${noun}`
                        : `Showing ${visibleCount} of ${total} ${noun}`;
                }

                if (noResults) {
                    noResults.classList.toggle('d-none', !(items.length > 0 && visibleCount === 0));
                }
            };

            filterRequests();

            if (searchInput) {
                searchInput.addEventListener('input', filterRequests);
            }
            if (statusSelect) {
                statusSelect.addEventListener('change', filterRequests);
            }

            clearButtons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    if (searchInput) {
                        searchInput.value = '';
                    }
                    if (statusSelect) {
                        statusSelect.value = 'all';
                    }
                    filterRequests();
                    if (searchInput) {
                        searchInput.focus();
                    }
                });
            });
        }

        const createForm = document.querySelector('[data-officer-request-form]');
        if (createForm) {
            const createSubmitBtn = createForm.querySelector('[data-officer-request-submit]');
            let createSubmitting = false;

            createForm.addEventListener('submit', (event) => {
                if (createSubmitting) {
                    event.preventDefault();
                    return;
                }
                if (!createForm.checkValidity()) {
                    event.preventDefault();
                    const firstInvalid = createForm.querySelector(':invalid');
                    if (firstInvalid) {
                        firstInvalid.focus();
                    }
                    return;
                }
                createSubmitting = true;
                createForm.setAttribute('aria-busy', 'true');
                if (createSubmitBtn) {
                    window.setTimeout(() => {
                        createSubmitBtn.disabled = true;
                    }, 0);
                }
            });
        }

        const modal = document.getElementById('officerRequestDecisionModal');
        const decisionForm = document.getElementById('officerRequestDecisionForm');
        const decisionValueEl = document.getElementById('officerRequestDecisionValue');
        const titleEl = document.getElementById('officerRequestDecisionModalLabel');
        const msgEl = document.getElementById('officerRequestDecisionMessage');
        const submitBtn = document.getElementById('officerRequestDecisionSubmit');
        const decisionButtons = document.querySelectorAll('[data-officer-req-decision-btn]');

        const isValidSameOriginUrl = (rawUrl) => {
            if (!rawUrl) {
                return false;
            }
            const trimmed = rawUrl.trim();
            if (!trimmed || trimmed === '#' || trimmed.startsWith('#') || trimmed.startsWith('//')) {
                return false;
            }
            try {
                const parsed = new URL(trimmed, window.location.href);
                if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
                    return false;
                }
                return parsed.origin === window.location.origin;
            } catch (err) {
                return false;
            }
        };

        const resetDecisionModal = () => {
            if (decisionForm) {
                decisionForm.setAttribute('action', '');
                decisionForm.removeAttribute('aria-busy');
            }
            if (decisionValueEl) {
                decisionValueEl.value = '';
            }
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Confirm';
                submitBtn.className = 'btn btn-primary';
            }
            if (titleEl) {
                titleEl.textContent = 'Review Officer Request';
            }
            if (msgEl) {
                msgEl.textContent = 'Confirm decision for this officer request.';
            }
        };

        if (modal && decisionForm && submitBtn) {
            let decisionSubmitting = false;
            resetDecisionModal();

            decisionButtons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    const url = btn.getAttribute('data-decision-url') || '';
                    const type = btn.getAttribute('data-decision-type') || 'approve';
                    const studentName = (btn.getAttribute('data-student-name') || '').trim() || 'this student';
                    const roleLabel = (btn.getAttribute('data-role-label') || '').trim() || 'officer';

                    if (isValidSameOriginUrl(url)) {
                        decisionForm.setAttribute('action', url.trim());
                        if (decisionValueEl) {
                            decisionValueEl.value = type;
                        }
                        submitBtn.disabled = false;
                        if (type === 'decline') {
                            if (titleEl) {
                                titleEl.textContent = 'Decline Officer Request';
                            }
                            if (msgEl) {
                                msgEl.textContent = `Are you sure you want to decline appointing ${studentName} as ${roleLabel}?`;
                            }
                            submitBtn.textContent = 'Decline Request';
                            submitBtn.className = 'btn btn-danger';
                        } else {
                            if (titleEl) {
                                titleEl.textContent = 'Approve Officer Request';
                            }
                            if (msgEl) {
                                msgEl.textContent = `Approve appointing ${studentName} as ${roleLabel}?`;
                            }
                            submitBtn.textContent = 'Approve Request';
                            submitBtn.className = 'btn-app-primary';
                        }
                    } else {
                        resetDecisionModal();
                    }
                });
            });

            decisionForm.addEventListener('submit', (event) => {
                const actionUrl = decisionForm.getAttribute('action') || '';
                if (decisionSubmitting || submitBtn.disabled || !isValidSameOriginUrl(actionUrl)) {
                    event.preventDefault();
                    return;
                }
                decisionSubmitting = true;
                decisionForm.setAttribute('aria-busy', 'true');
                window.setTimeout(() => {
                    submitBtn.disabled = true;
                }, 0);
            });

            modal.addEventListener('hidden.bs.modal', () => {
                decisionSubmitting = false;
                resetDecisionModal();
            });
        }
    },

    /**
     * Prevent accidental duplicate submissions and provide client-side usability validation
     * on the Student Profile edit form. Verified identity fields remain read-only.
     */
    initProfileEdit() {
        const form = document.querySelector('[data-profile-edit-form]');
        if (!form) {
            return;
        }

        const submitBtn = form.querySelector('[data-profile-submit-btn]');
        let isSubmitting = false;

        form.addEventListener('submit', (event) => {
            if (isSubmitting) {
                event.preventDefault();
                return;
            }
            if (!form.checkValidity()) {
                event.preventDefault();
                const firstInvalid = form.querySelector(':invalid');
                if (firstInvalid) {
                    firstInvalid.focus();
                }
                return;
            }
            isSubmitting = true;
            form.setAttribute('aria-busy', 'true');
            if (submitBtn) {
                window.setTimeout(() => {
                    submitBtn.disabled = true;
                }, 0);
            }
        });
    },

    /**
     * Validate password change fields (SRS FR-07: >= 8 chars, not numeric-only, confirmation match)
     * and prevent accidental duplicate submissions.
     */
    initPasswordChange() {
        const form = document.querySelector('[data-password-change-form]');
        if (!form) {
            return;
        }

        const newPass1 = document.getElementById('id_new_password1');
        const newPass2 = document.getElementById('id_new_password2');
        const err1 = document.getElementById('id_new_password1_client_error');
        const err2 = document.getElementById('id_new_password2_client_error');
        const submitBtn = form.querySelector('[data-password-change-submit]');
        let isSubmitting = false;

        const setFieldError = (input, errorBox, message) => {
            if (!input) {
                return;
            }
            if (message) {
                input.classList.add('is-invalid');
                input.setAttribute('aria-invalid', 'true');
                if (errorBox) {
                    errorBox.textContent = message;
                    errorBox.classList.remove('d-none');
                    errorBox.classList.add('d-block');
                }
            } else {
                input.classList.remove('is-invalid');
                input.removeAttribute('aria-invalid');
                if (errorBox) {
                    errorBox.textContent = '';
                    errorBox.classList.remove('d-block');
                    errorBox.classList.add('d-none');
                }
            }
        };

        const validateNewPassword1 = () => {
            if (!newPass1) {
                return true;
            }
            const val = newPass1.value;
            if (!val) {
                setFieldError(newPass1, err1, '');
                return false;
            }
            if (val.length < 8) {
                setFieldError(newPass1, err1, 'Password must be at least 8 characters long.');
                return false;
            }
            if (/^\d+$/.test(val)) {
                setFieldError(newPass1, err1, 'Password cannot contain only numeric characters.');
                return false;
            }
            setFieldError(newPass1, err1, '');
            return true;
        };

        const validateNewPassword2 = () => {
            if (!newPass1 || !newPass2) {
                return true;
            }
            if (!newPass2.value) {
                setFieldError(newPass2, err2, '');
                return false;
            }
            if (newPass1.value !== newPass2.value) {
                setFieldError(newPass2, err2, 'Password confirmation must match the new password.');
                return false;
            }
            setFieldError(newPass2, err2, '');
            return true;
        };

        if (newPass1) {
            newPass1.addEventListener('input', () => {
                validateNewPassword1();
                if (newPass2 && newPass2.value) {
                    validateNewPassword2();
                }
            });
        }

        if (newPass2) {
            newPass2.addEventListener('input', validateNewPassword2);
        }

        form.addEventListener('submit', (event) => {
            if (isSubmitting) {
                event.preventDefault();
                return;
            }

            const ok1 = validateNewPassword1();
            const ok2 = validateNewPassword2();

            if (!form.checkValidity() || !ok1 || !ok2) {
                event.preventDefault();
                if (!ok1 && newPass1) {
                    newPass1.focus();
                } else if (!ok2 && newPass2) {
                    newPass2.focus();
                }
                return;
            }

            isSubmitting = true;
            form.setAttribute('aria-busy', 'true');
            if (submitBtn) {
                window.setTimeout(() => {
                    submitBtn.disabled = true;
                }, 0);
            }
        });
    },

    /**
     * Prevent accidental duplicate submissions on the Account Status resubmission form.
     * File type/size validation for #id_id_photo is handled by App.initIdPhotoValidation().
     */
    initAccountStatus() {
        const resubmitForm = document.querySelector('[data-status-resubmit-form]');
        if (!resubmitForm) {
            return;
        }

        const submitBtn = resubmitForm.querySelector('[data-status-submit-btn]');
        let isSubmitting = false;

        resubmitForm.addEventListener('submit', (event) => {
            if (isSubmitting) {
                event.preventDefault();
                return;
            }
            if (!resubmitForm.checkValidity()) {
                return;
            }
            isSubmitting = true;
            resubmitForm.setAttribute('aria-busy', 'true');
            if (submitBtn) {
                window.setTimeout(() => {
                    submitBtn.disabled = true;
                    submitBtn.textContent = 'Resubmitting...';
                }, 0);
            }
        });
    },

    /**
     * Filter loaded System Admin audit log records by actor/action/target,
     * canonical action type, and date range with live result count.
     */
    initAuditLog() {
        const searchInput = document.querySelector('[data-audit-search]');
        const actionSelect = document.querySelector('[data-audit-action]');
        const dateFromInput = document.querySelector('[data-audit-date-from]');
        const dateToInput = document.querySelector('[data-audit-date-to]');
        const clearButtons = document.querySelectorAll('[data-audit-clear]');
        const items = Array.from(document.querySelectorAll('[data-audit-item]'));
        const noResults = document.getElementById('auditNoResults');
        const countEl = document.getElementById('auditResultCount');

        if ((!searchInput && !actionSelect && !dateFromInput && !dateToInput) || !items.length) {
            return;
        }

        const filterAudit = () => {
            const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
            const action = actionSelect ? actionSelect.value.toLowerCase() : 'all';
            const dateFrom = dateFromInput ? dateFromInput.value : '';
            const dateTo = dateToInput ? dateToInput.value : '';
            const total = items.length;
            let visibleCount = 0;

            items.forEach((item) => {
                const actor = (item.getAttribute('data-audit-actor') || '').toLowerCase();
                const actionKey = (item.getAttribute('data-audit-action-key') || '').toLowerCase();
                const target = (item.getAttribute('data-audit-target') || '').toLowerCase();
                const rowDate = item.getAttribute('data-audit-date') || '';

                const matchesQuery = !query || actor.includes(query) || actionKey.includes(query) || target.includes(query);
                const matchesAction = action === 'all' || actionKey === action;
                const matchesFrom = !dateFrom || (rowDate && rowDate >= dateFrom);
                const matchesTo = !dateTo || (rowDate && rowDate <= dateTo);
                const visible = matchesQuery && matchesAction && matchesFrom && matchesTo;

                item.classList.toggle('d-none', !visible);
                if (visible) {
                    visibleCount += 1;
                }
            });

            if (countEl) {
                const noun = total === 1 ? 'record' : 'records';
                countEl.textContent = visibleCount === total
                    ? `Showing ${total} ${noun}`
                    : `Showing ${visibleCount} of ${total} loaded ${noun}`;
            }

            if (noResults) {
                noResults.classList.toggle('d-none', !(items.length > 0 && visibleCount === 0));
            }
        };

        filterAudit();

        if (searchInput) {
            searchInput.addEventListener('input', filterAudit);
        }
        if (actionSelect) {
            actionSelect.addEventListener('change', filterAudit);
        }
        if (dateFromInput) {
            dateFromInput.addEventListener('change', filterAudit);
        }
        if (dateToInput) {
            dateToInput.addEventListener('change', filterAudit);
        }

        clearButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                if (searchInput) {
                    searchInput.value = '';
                }
                if (actionSelect) {
                    actionSelect.value = 'all';
                }
                if (dateFromInput) {
                    dateFromInput.value = '';
                }
                if (dateToInput) {
                    dateToInput.value = '';
                }
                filterAudit();
                if (searchInput) {
                    searchInput.focus();
                }
            });
        });
    },

    /**
     * Filter users in System Admin User Management and handle status/role confirmation modals.
     */
    initUserManagement() {
        const searchInput = document.querySelector('[data-user-mgmt-search]');
        const statusSelect = document.querySelector('[data-user-mgmt-status]');
        const roleSelect = document.querySelector('[data-user-mgmt-role]');
        const clearButtons = document.querySelectorAll('[data-user-mgmt-clear]');
        const items = Array.from(document.querySelectorAll('[data-user-mgmt-item]'));
        const noResults = document.getElementById('userMgmtNoResults');
        const countEl = document.getElementById('userMgmtResultCount');

        if ((searchInput || statusSelect || roleSelect) && items.length) {
            const filterUsers = () => {
                const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
                const status = statusSelect ? statusSelect.value.toLowerCase() : 'all';
                const role = roleSelect ? roleSelect.value.toLowerCase() : 'all';
                const total = items.length;
                let visibleCount = 0;

                items.forEach((item) => {
                    const name = (item.getAttribute('data-user-name') || '').toLowerCase();
                    const uid = (item.getAttribute('data-user-uid') || '').toLowerCase();
                    const email = (item.getAttribute('data-user-email') || '').toLowerCase();
                    const itemStatus = (item.getAttribute('data-user-status') || '').toLowerCase();
                    const itemRole = (item.getAttribute('data-user-role') || '').toLowerCase();

                    const matchesQuery = !query || name.includes(query) || uid.includes(query) || email.includes(query);
                    const matchesStatus = status === 'all' || itemStatus === status;
                    const matchesRole = role === 'all' || itemRole === role;
                    const visible = matchesQuery && matchesStatus && matchesRole;

                    item.classList.toggle('d-none', !visible);
                    if (visible) {
                        visibleCount += 1;
                    }
                });

                if (countEl) {
                    const noun = total === 1 ? 'user' : 'users';
                    countEl.textContent = visibleCount === total
                        ? `Showing ${total} ${noun}`
                        : `Showing ${visibleCount} of ${total} ${noun}`;
                }

                if (noResults) {
                    noResults.classList.toggle('d-none', !(items.length > 0 && visibleCount === 0));
                }
            };

            filterUsers();

            if (searchInput) {
                searchInput.addEventListener('input', filterUsers);
            }
            if (statusSelect) {
                statusSelect.addEventListener('change', filterUsers);
            }
            if (roleSelect) {
                roleSelect.addEventListener('change', filterUsers);
            }

            clearButtons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    if (searchInput) {
                        searchInput.value = '';
                    }
                    if (statusSelect) {
                        statusSelect.value = 'all';
                    }
                    if (roleSelect) {
                        roleSelect.value = 'all';
                    }
                    filterUsers();
                    if (searchInput) {
                        searchInput.focus();
                    }
                });
            });
        }

        const isValidSameOriginUrl = (rawUrl) => {
            if (!rawUrl) {
                return false;
            }
            const trimmed = rawUrl.trim();
            if (!trimmed || trimmed === '#' || trimmed.startsWith('#') || trimmed.startsWith('//')) {
                return false;
            }
            try {
                const parsed = new URL(trimmed, window.location.href);
                if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
                    return false;
                }
                return parsed.origin === window.location.origin;
            } catch (err) {
                return false;
            }
        };

        const statusModal = document.getElementById('userStatusConfirmModal');
        const statusForm = document.getElementById('userStatusConfirmForm');
        const statusTitleEl = document.getElementById('userStatusConfirmModalLabel');
        const statusMsgEl = document.getElementById('userStatusConfirmMessage');
        const statusSubmitBtn = document.getElementById('userStatusConfirmSubmit');
        const statusButtons = document.querySelectorAll('[data-user-status-btn]');

        const resetStatusModal = () => {
            if (statusForm) {
                statusForm.setAttribute('action', '');
                statusForm.removeAttribute('aria-busy');
            }
            if (statusSubmitBtn) {
                statusSubmitBtn.disabled = true;
                statusSubmitBtn.textContent = 'Confirm';
                statusSubmitBtn.className = 'btn btn-primary';
            }
            if (statusTitleEl) {
                statusTitleEl.textContent = 'Update Account Status';
            }
            if (statusMsgEl) {
                statusMsgEl.textContent = 'Confirm account status change for this user.';
            }
        };

        if (statusModal && statusForm && statusSubmitBtn) {
            let statusSubmitting = false;
            resetStatusModal();

            statusButtons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    const url = btn.getAttribute('data-toggle-url') || '';
                    const userName = (btn.getAttribute('data-user-name') || '').trim() || 'this user';
                    const isActive = btn.getAttribute('data-user-active') === 'true';

                    if (isValidSameOriginUrl(url)) {
                        statusForm.setAttribute('action', url.trim());
                        statusSubmitBtn.disabled = false;
                        if (statusTitleEl) {
                            statusTitleEl.textContent = isActive ? 'Deactivate Account' : 'Activate Account';
                        }
                        if (statusMsgEl) {
                            statusMsgEl.textContent = isActive
                                ? `Are you sure you want to deactivate ${userName}? They will no longer be able to sign in.`
                                : `Are you sure you want to reactivate ${userName}?`;
                        }
                        statusSubmitBtn.textContent = isActive ? 'Deactivate Account' : 'Activate Account';
                        statusSubmitBtn.className = isActive ? 'btn btn-danger' : 'btn-app-primary';
                    } else {
                        resetStatusModal();
                    }
                });
            });

            statusForm.addEventListener('submit', (event) => {
                const actionUrl = statusForm.getAttribute('action') || '';
                if (statusSubmitting || statusSubmitBtn.disabled || !isValidSameOriginUrl(actionUrl)) {
                    event.preventDefault();
                    return;
                }
                statusSubmitting = true;
                statusForm.setAttribute('aria-busy', 'true');
                window.setTimeout(() => {
                    statusSubmitBtn.disabled = true;
                }, 0);
            });

            statusModal.addEventListener('hidden.bs.modal', () => {
                statusSubmitting = false;
                resetStatusModal();
            });
        }

        const roleModal = document.getElementById('userRoleConfirmModal');
        const roleForm = document.getElementById('userRoleConfirmForm');
        const roleNameEl = document.getElementById('userRoleModalName');
        const roleCurrentEl = document.getElementById('userRoleModalCurrent');
        const roleModalSelect = document.getElementById('userRoleModalSelect');
        const roleSubmitBtn = document.getElementById('userRoleConfirmSubmit');
        const roleButtons = document.querySelectorAll('[data-user-role-btn]');

        const resetRoleModal = () => {
            if (roleForm) {
                roleForm.setAttribute('action', '');
                roleForm.removeAttribute('aria-busy');
            }
            if (roleSubmitBtn) {
                roleSubmitBtn.disabled = true;
            }
            if (roleNameEl) {
                roleNameEl.textContent = 'this user';
            }
            if (roleCurrentEl) {
                roleCurrentEl.textContent = 'Not assigned';
            }
            if (roleModalSelect) {
                roleModalSelect.value = '';
            }
        };

        if (roleModal && roleForm && roleSubmitBtn) {
            let roleSubmitting = false;
            resetRoleModal();

            roleButtons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    const url = btn.getAttribute('data-role-url') || '';
                    const userName = (btn.getAttribute('data-user-name') || '').trim() || 'this user';
                    const currentRoleKey = btn.getAttribute('data-current-role-key') || '';
                    const currentRoleLabel = (btn.getAttribute('data-current-role-label') || '').trim() || 'Not assigned';

                    if (isValidSameOriginUrl(url)) {
                        roleForm.setAttribute('action', url.trim());
                        roleSubmitBtn.disabled = false;
                        if (roleNameEl) {
                            roleNameEl.textContent = userName;
                        }
                        if (roleCurrentEl) {
                            roleCurrentEl.textContent = currentRoleLabel;
                        }
                        if (roleModalSelect && currentRoleKey) {
                            roleModalSelect.value = currentRoleKey;
                        }
                    } else {
                        resetRoleModal();
                    }
                });
            });

            roleForm.addEventListener('submit', (event) => {
                const actionUrl = roleForm.getAttribute('action') || '';
                if (roleSubmitting || roleSubmitBtn.disabled || !isValidSameOriginUrl(actionUrl)) {
                    event.preventDefault();
                    return;
                }
                const userName = roleNameEl ? roleNameEl.textContent : 'this user';
                const currentLabel = roleCurrentEl ? roleCurrentEl.textContent : '';
                const selectedOpt = roleModalSelect && roleModalSelect.options[roleModalSelect.selectedIndex];
                const newLabel = selectedOpt ? selectedOpt.text : '';
                if (!window.confirm(`Change global role for ${userName} from "${currentLabel}" to "${newLabel}"?`)) {
                    event.preventDefault();
                    return;
                }
                roleSubmitting = true;
                roleForm.setAttribute('aria-busy', 'true');
                window.setTimeout(() => {
                    roleSubmitBtn.disabled = true;
                }, 0);
            });

            roleModal.addEventListener('hidden.bs.modal', () => {
                roleSubmitting = false;
                resetRoleModal();
            });
        }
    },

    /**
     * Validate rejection reasons, confirm verification decisions, and prevent duplicate submissions
     * on the System Admin Registration Verification Queue.
     */
    initRegistrationVerifications() {
        const approveForms = document.querySelectorAll('[data-verification-approve-form]');
        const rejectForms = document.querySelectorAll('[data-verification-reject-form]');

        if (!approveForms.length && !rejectForms.length) {
            return;
        }

        const lockFormSubmission = (form) => {
            form.setAttribute('aria-busy', 'true');
            const btns = form.querySelectorAll('[data-verification-submit-btn]');
            window.setTimeout(() => {
                btns.forEach((btn) => {
                    btn.disabled = true;
                });
            }, 0);
        };

        approveForms.forEach((form) => {
            let isSubmitting = false;
            form.addEventListener('submit', (event) => {
                if (isSubmitting) {
                    event.preventDefault();
                    return;
                }
                const studentName = form.getAttribute('data-student-name') || 'this student';
                if (!window.confirm(`Approve registration for ${studentName}?`)) {
                    event.preventDefault();
                    return;
                }
                isSubmitting = true;
                lockFormSubmission(form);
            });
        });

        rejectForms.forEach((form) => {
            let isSubmitting = false;
            const textarea = form.querySelector('textarea[name="rejection_reason"]');
            const clientError = textarea
                ? form.querySelector('[id^="id_rejection_reason_client_error_"]')
                : null;

            if (textarea && clientError) {
                textarea.addEventListener('input', () => {
                    if (textarea.value.trim()) {
                        textarea.classList.remove('is-invalid');
                        textarea.removeAttribute('aria-invalid');
                        clientError.textContent = '';
                        clientError.classList.remove('d-block');
                        clientError.classList.add('d-none');
                    }
                });
            }

            form.addEventListener('submit', (event) => {
                if (isSubmitting) {
                    event.preventDefault();
                    return;
                }
                if (textarea && !textarea.value.trim()) {
                    event.preventDefault();
                    textarea.classList.add('is-invalid');
                    textarea.setAttribute('aria-invalid', 'true');
                    if (clientError) {
                        clientError.textContent = 'Please provide a rejection reason before rejecting.';
                        clientError.classList.remove('d-none');
                        clientError.classList.add('d-block');
                    }
                    textarea.focus();
                    return;
                }
                const studentName = form.getAttribute('data-student-name') || 'this student';
                if (!window.confirm(`Reject registration for ${studentName}?`)) {
                    event.preventDefault();
                    return;
                }
                isSubmitting = true;
                lockFormSubmission(form);
            });
        });
    },

    /**
     * Prevent repeated submissions while a mark-as-read notification form is submitting.
     */
    initNotifications() {
        const readForms = document.querySelectorAll('[data-notification-read-form]');
        if (!readForms.length) {
            return;
        }

        readForms.forEach((form) => {
            let isSubmitting = false;
            const submitBtn = form.querySelector('[data-notification-read-btn]');

            form.addEventListener('submit', (event) => {
                if (isSubmitting) {
                    event.preventDefault();
                    return;
                }
                isSubmitting = true;
                form.setAttribute('aria-busy', 'true');
                if (submitBtn) {
                    window.setTimeout(() => {
                        submitBtn.disabled = true;
                    }, 0);
                }
            });
        });
    },

    /**
     * Filter executive reports, validate return comments, prevent duplicate decisions,
     * and handle the Accept Report confirmation modal with same-origin URL validation.
     */
    initExecutiveDashboard() {
        const searchInput = document.querySelector('[data-exec-reports-search]');
        const statusSelect = document.querySelector('[data-exec-reports-status]');
        const clearButtons = document.querySelectorAll('[data-exec-reports-clear]');
        const items = Array.from(document.querySelectorAll('[data-exec-report-item]'));
        const noResults = document.getElementById('execReportsNoResults');
        const countEl = document.getElementById('execReportsResultCount');

        if ((searchInput || statusSelect) && items.length) {
            const filterReports = () => {
                const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
                const status = statusSelect ? statusSelect.value.toLowerCase() : 'all';
                const total = items.length;
                let visibleCount = 0;

                items.forEach((item) => {
                    const title = (item.getAttribute('data-report-title') || '').toLowerCase();
                    const club = (item.getAttribute('data-report-club') || '').toLowerCase();
                    const itemStatus = (item.getAttribute('data-report-status') || '').toLowerCase();

                    const matchesQuery = !query || title.includes(query) || club.includes(query);
                    const matchesStatus = status === 'all' || itemStatus === status;
                    const visible = matchesQuery && matchesStatus;

                    item.classList.toggle('d-none', !visible);
                    if (visible) {
                        visibleCount += 1;
                    }
                });

                if (countEl) {
                    const noun = total === 1 ? 'report' : 'reports';
                    countEl.textContent = visibleCount === total
                        ? `Showing ${total} ${noun}`
                        : `Showing ${visibleCount} of ${total} ${noun}`;
                }

                if (noResults) {
                    noResults.classList.toggle('d-none', !(items.length > 0 && visibleCount === 0));
                }
            };

            filterReports();

            if (searchInput) {
                searchInput.addEventListener('input', filterReports);
            }
            if (statusSelect) {
                statusSelect.addEventListener('change', filterReports);
            }

            clearButtons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    if (searchInput) {
                        searchInput.value = '';
                    }
                    if (statusSelect) {
                        statusSelect.value = 'all';
                    }
                    filterReports();
                    if (searchInput) {
                        searchInput.focus();
                    }
                });
            });
        }

        const returnForm = document.querySelector('[data-exec-return-form]');
        if (returnForm) {
            const commentsInput = document.getElementById('id_exec_reviewer_comments');
            const clientError = document.getElementById('id_exec_reviewer_comments_client_error');
            const decisionBtns = Array.from(returnForm.querySelectorAll('[data-exec-decision-btn]'));
            let isSubmitting = false;

            const clearCommentError = () => {
                if (commentsInput) {
                    commentsInput.classList.remove('is-invalid');
                    commentsInput.removeAttribute('aria-invalid');
                }
                if (clientError) {
                    clientError.textContent = '';
                    clientError.classList.remove('d-block');
                    clientError.classList.add('d-none');
                }
            };

            if (commentsInput) {
                commentsInput.addEventListener('input', () => {
                    if (commentsInput.value.trim()) {
                        clearCommentError();
                    }
                });
            }

            returnForm.addEventListener('submit', (event) => {
                if (isSubmitting) {
                    event.preventDefault();
                    return;
                }
                if (commentsInput && !commentsInput.value.trim()) {
                    event.preventDefault();
                    commentsInput.classList.add('is-invalid');
                    commentsInput.setAttribute('aria-invalid', 'true');
                    if (clientError) {
                        clientError.textContent = 'Please provide reviewer comments explaining the required corrections.';
                        clientError.classList.remove('d-none');
                        clientError.classList.add('d-block');
                    }
                    commentsInput.focus();
                    return;
                }
                isSubmitting = true;
                returnForm.setAttribute('aria-busy', 'true');
                window.setTimeout(() => {
                    decisionBtns.forEach((btn) => {
                        btn.disabled = true;
                    });
                }, 0);
            });
        }

        const acceptModal = document.getElementById('execAcceptReportModal');
        const acceptForm = document.getElementById('execAcceptReportForm');
        const acceptTitleEl = document.getElementById('execAcceptReportTitle');
        const acceptSubmitBtn = document.getElementById('execAcceptReportSubmit');
        const acceptButtons = document.querySelectorAll('[data-exec-accept-btn]');
        const defaultTitle = 'this report';

        const isValidSameOriginUrl = (rawUrl) => {
            if (!rawUrl) {
                return false;
            }
            const trimmed = rawUrl.trim();
            if (!trimmed || trimmed === '#' || trimmed.startsWith('#') || trimmed.startsWith('//')) {
                return false;
            }
            try {
                const parsed = new URL(trimmed, window.location.href);
                if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
                    return false;
                }
                return parsed.origin === window.location.origin;
            } catch (err) {
                return false;
            }
        };

        const resetAcceptModal = () => {
            if (acceptForm) {
                acceptForm.setAttribute('action', '');
            }
            if (acceptSubmitBtn) {
                acceptSubmitBtn.disabled = true;
            }
            if (acceptTitleEl) {
                acceptTitleEl.textContent = defaultTitle;
            }
        };

        if (acceptModal && acceptForm && acceptSubmitBtn) {
            resetAcceptModal();

            acceptButtons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    const url = btn.getAttribute('data-accept-url') || '';
                    const title = (btn.getAttribute('data-report-title') || '').trim() || defaultTitle;

                    if (isValidSameOriginUrl(url)) {
                        acceptForm.setAttribute('action', url.trim());
                        acceptSubmitBtn.disabled = false;
                        if (acceptTitleEl) {
                            acceptTitleEl.textContent = title;
                        }
                    } else {
                        resetAcceptModal();
                    }
                });
            });

            acceptForm.addEventListener('submit', (event) => {
                const actionUrl = acceptForm.getAttribute('action') || '';
                if (acceptSubmitBtn.disabled || !isValidSameOriginUrl(actionUrl)) {
                    event.preventDefault();
                }
            });

            acceptModal.addEventListener('hidden.bs.modal', resetAcceptModal);
        }
    },

    /**
     * Filter club reports by title/period and status with live result count,
     * prevent duplicate report form submissions, and handle submit confirmation modal.
     */
    initClubReports() {
        const searchInput = document.querySelector('[data-reports-search]');
        const statusSelect = document.querySelector('[data-reports-status]');
        const clearButtons = document.querySelectorAll('[data-reports-clear]');
        const items = Array.from(document.querySelectorAll('[data-report-item]'));
        const noResults = document.getElementById('clubReportsNoResults');
        const countEl = document.getElementById('clubReportsResultCount');

        if ((searchInput || statusSelect) && items.length) {
            const filterReports = () => {
                const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
                const status = statusSelect ? statusSelect.value.toLowerCase() : 'all';
                const total = items.length;
                let visibleCount = 0;

                items.forEach((item) => {
                    const title = (item.getAttribute('data-report-title') || '').toLowerCase();
                    const period = (item.getAttribute('data-report-period') || '').toLowerCase();
                    const itemStatus = (item.getAttribute('data-report-status') || '').toLowerCase();

                    const matchesQuery = !query || title.includes(query) || period.includes(query);
                    const matchesStatus = status === 'all' || itemStatus === status;
                    const visible = matchesQuery && matchesStatus;

                    item.classList.toggle('d-none', !visible);
                    if (visible) {
                        visibleCount += 1;
                    }
                });

                if (countEl) {
                    const noun = total === 1 ? 'report' : 'reports';
                    countEl.textContent = visibleCount === total
                        ? `Showing ${total} ${noun}`
                        : `Showing ${visibleCount} of ${total} ${noun}`;
                }

                if (noResults) {
                    noResults.classList.toggle('d-none', !(items.length > 0 && visibleCount === 0));
                }
            };

            filterReports();

            if (searchInput) {
                searchInput.addEventListener('input', filterReports);
            }
            if (statusSelect) {
                statusSelect.addEventListener('change', filterReports);
            }

            clearButtons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    if (searchInput) {
                        searchInput.value = '';
                    }
                    if (statusSelect) {
                        statusSelect.value = 'all';
                    }
                    filterReports();
                    if (searchInput) {
                        searchInput.focus();
                    }
                });
            });
        }

        const reportForm = document.querySelector('[data-report-form]');
        if (reportForm) {
            const submitBtns = Array.from(reportForm.querySelectorAll('[data-report-submit-btn]'));
            let isSubmitting = false;

            reportForm.addEventListener('submit', (event) => {
                if (isSubmitting) {
                    event.preventDefault();
                    return;
                }
                isSubmitting = true;
                reportForm.setAttribute('aria-busy', 'true');
                window.setTimeout(() => {
                    submitBtns.forEach((btn) => {
                        btn.disabled = true;
                    });
                }, 0);
            });
        }

        const submitModal = document.getElementById('submitReportModal');
        const submitForm = document.getElementById('submitReportForm');
        const submitTitleEl = document.getElementById('submitReportTitle');
        const submitConfirmBtn = document.getElementById('submitReportConfirmBtn');
        const submitButtons = document.querySelectorAll('[data-submit-report-btn]');
        const defaultTitle = 'this report';

        const isValidSameOriginUrl = (rawUrl) => {
            if (!rawUrl) {
                return false;
            }
            const trimmed = rawUrl.trim();
            if (!trimmed || trimmed === '#' || trimmed.startsWith('#') || trimmed.startsWith('//')) {
                return false;
            }
            try {
                const parsed = new URL(trimmed, window.location.href);
                if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
                    return false;
                }
                return parsed.origin === window.location.origin;
            } catch (err) {
                return false;
            }
        };

        const resetSubmitModal = () => {
            if (submitForm) {
                submitForm.setAttribute('action', '');
            }
            if (submitConfirmBtn) {
                submitConfirmBtn.disabled = true;
            }
            if (submitTitleEl) {
                submitTitleEl.textContent = defaultTitle;
            }
        };

        if (submitModal && submitForm && submitConfirmBtn) {
            resetSubmitModal();

            submitButtons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    const url = btn.getAttribute('data-submit-url') || '';
                    const title = (btn.getAttribute('data-report-title') || '').trim() || defaultTitle;

                    if (isValidSameOriginUrl(url)) {
                        submitForm.setAttribute('action', url.trim());
                        submitConfirmBtn.disabled = false;
                        if (submitTitleEl) {
                            submitTitleEl.textContent = title;
                        }
                    } else {
                        resetSubmitModal();
                    }
                });
            });

            submitForm.addEventListener('submit', (event) => {
                const actionUrl = submitForm.getAttribute('action') || '';
                if (submitConfirmBtn.disabled || !isValidSameOriginUrl(actionUrl)) {
                    event.preventDefault();
                }
            });

            submitModal.addEventListener('hidden.bs.modal', resetSubmitModal);
        }
    },

    /**
     * Filter club gallery images, validate & preview upload files (JPG/PNG <= 2 MB),
     * and safely handle the delete confirmation modal.
     */
    initClubGallery() {
        const searchInput = document.querySelector('[data-gallery-search]');
        const visibilitySelect = document.querySelector('[data-gallery-visibility]');
        const clearButtons = document.querySelectorAll('[data-gallery-clear]');
        const items = Array.from(document.querySelectorAll('[data-gallery-item]'));
        const noResults = document.getElementById('galleryNoResults');
        const countEl = document.getElementById('galleryResultCount');

        if ((searchInput || visibilitySelect) && items.length) {
            const filterGallery = () => {
                const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
                const visibility = visibilitySelect ? visibilitySelect.value.toLowerCase() : 'all';
                const total = items.length;
                let visibleCount = 0;

                items.forEach((item) => {
                    const caption = (item.getAttribute('data-gallery-caption') || '').toLowerCase();
                    const itemVisibility = (item.getAttribute('data-gallery-visibility') || '').toLowerCase();

                    const matchesQuery = !query || caption.includes(query);
                    const matchesVisibility = visibility === 'all' || itemVisibility === visibility;
                    const visible = matchesQuery && matchesVisibility;

                    item.classList.toggle('d-none', !visible);
                    if (visible) {
                        visibleCount += 1;
                    }
                });

                if (countEl) {
                    const noun = total === 1 ? 'image' : 'images';
                    countEl.textContent = visibleCount === total
                        ? `Showing ${total} ${noun}`
                        : `Showing ${visibleCount} of ${total} ${noun}`;
                }

                if (noResults) {
                    noResults.classList.toggle('d-none', !(items.length > 0 && visibleCount === 0));
                }
            };

            filterGallery();

            if (searchInput) {
                searchInput.addEventListener('input', filterGallery);
            }
            if (visibilitySelect) {
                visibilitySelect.addEventListener('change', filterGallery);
            }

            clearButtons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    if (searchInput) {
                        searchInput.value = '';
                    }
                    if (visibilitySelect) {
                        visibilitySelect.value = 'all';
                    }
                    filterGallery();
                    if (searchInput) {
                        searchInput.focus();
                    }
                });
            });
        }

        const fileInput = document.getElementById('id_gallery_image');
        const clearFileBtn = document.getElementById('galleryImageClearBtn');
        const clientError = document.getElementById('id_gallery_image_client_error');
        const serverError = document.getElementById('id_gallery_image_error');
        const previewWrap = document.getElementById('galleryImagePreviewWrap');
        const previewImg = document.getElementById('galleryImagePreviewImg');
        let activeObjectUrl = null;

        if (fileInput) {
            const maxBytes = Number(fileInput.getAttribute('data-max-size-bytes')) || 2 * 1024 * 1024;
            const allowedMimeTypes = ['image/jpeg', 'image/png'];
            const allowedExtensions = ['.jpg', '.jpeg', '.png'];

            const clearPreview = () => {
                if (activeObjectUrl) {
                    URL.revokeObjectURL(activeObjectUrl);
                    activeObjectUrl = null;
                }
                if (previewImg) {
                    previewImg.removeAttribute('src');
                }
                if (previewWrap) {
                    previewWrap.classList.add('d-none');
                }
                if (clearFileBtn) {
                    clearFileBtn.classList.add('d-none');
                }
            };

            const setFileError = (message) => {
                fileInput.setCustomValidity('');
                if (message) {
                    fileInput.classList.add('is-invalid');
                    fileInput.setAttribute('aria-invalid', 'true');
                    if (clientError) {
                        clientError.textContent = message;
                        clientError.classList.remove('d-none');
                        clientError.classList.add('d-block');
                    }
                    clearPreview();
                } else {
                    if (!serverError) {
                        fileInput.classList.remove('is-invalid');
                        fileInput.removeAttribute('aria-invalid');
                    }
                    if (clientError) {
                        clientError.textContent = '';
                        clientError.classList.remove('d-block');
                        clientError.classList.add('d-none');
                    }
                }
            };

            fileInput.addEventListener('change', () => {
                const file = fileInput.files && fileInput.files[0];
                if (!file) {
                    setFileError('');
                    clearPreview();
                    return;
                }

                const lowerName = file.name.toLowerCase();
                const validExt = allowedExtensions.some((ext) => lowerName.endsWith(ext));
                const validMime = !file.type || allowedMimeTypes.includes(file.type);

                if (!validExt || !validMime) {
                    fileInput.value = '';
                    setFileError('Please select a JPG or PNG image file.');
                    return;
                }

                if (file.size > maxBytes) {
                    fileInput.value = '';
                    setFileError('The selected image exceeds the 2 MB maximum file size.');
                    return;
                }

                setFileError('');
                clearPreview();
                if (previewWrap && previewImg) {
                    activeObjectUrl = URL.createObjectURL(file);
                    previewImg.src = activeObjectUrl;
                    previewWrap.classList.remove('d-none');
                }
                if (clearFileBtn) {
                    clearFileBtn.classList.remove('d-none');
                }
            });

            if (clearFileBtn) {
                clearFileBtn.addEventListener('click', () => {
                    fileInput.value = '';
                    setFileError('');
                    clearPreview();
                    fileInput.focus();
                });
            }
        }

        const deleteModal = document.getElementById('deleteGalleryModal');
        const deleteForm = document.getElementById('deleteGalleryForm');
        const deleteCaptionEl = document.getElementById('deleteGalleryCaption');
        const deleteSubmitBtn = document.getElementById('deleteGallerySubmit');
        const deleteButtons = document.querySelectorAll('[data-delete-gallery-btn]');
        const defaultCaption = 'this image';

        const isValidSameOriginUrl = (rawUrl) => {
            if (!rawUrl) {
                return false;
            }
            const trimmed = rawUrl.trim();
            if (!trimmed || trimmed === '#' || trimmed.startsWith('#') || trimmed.startsWith('//')) {
                return false;
            }
            try {
                const parsed = new URL(trimmed, window.location.href);
                if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
                    return false;
                }
                return parsed.origin === window.location.origin;
            } catch (err) {
                return false;
            }
        };

        const resetDeleteModal = () => {
            if (deleteForm) {
                deleteForm.setAttribute('action', '');
            }
            if (deleteSubmitBtn) {
                deleteSubmitBtn.disabled = true;
            }
            if (deleteCaptionEl) {
                deleteCaptionEl.textContent = defaultCaption;
            }
        };

        if (deleteModal && deleteForm && deleteSubmitBtn) {
            resetDeleteModal();

            deleteButtons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    const url = btn.getAttribute('data-delete-url') || '';
                    const caption = (btn.getAttribute('data-gallery-caption') || '').trim() || defaultCaption;

                    if (isValidSameOriginUrl(url)) {
                        deleteForm.setAttribute('action', url.trim());
                        deleteSubmitBtn.disabled = false;
                        if (deleteCaptionEl) {
                            deleteCaptionEl.textContent = caption;
                        }
                    } else {
                        resetDeleteModal();
                    }
                });
            });

            deleteForm.addEventListener('submit', (event) => {
                const actionUrl = deleteForm.getAttribute('action') || '';
                if (deleteSubmitBtn.disabled || !isValidSameOriginUrl(actionUrl)) {
                    event.preventDefault();
                }
            });

            deleteModal.addEventListener('hidden.bs.modal', resetDeleteModal);
        }
    },

    /**
     * Filter the member library catalogue by book title or author with live result count.
     */
    initLibraryCatalogue() {
        const searchInput = document.querySelector('[data-catalogue-search]');
        const clearButtons = document.querySelectorAll('[data-catalogue-clear]');
        const items = Array.from(document.querySelectorAll('[data-catalogue-book-item]'));
        const noResults = document.getElementById('catalogueNoResults');
        const countEl = document.getElementById('catalogueResultCount');

        if (!searchInput || !items.length) {
            return;
        }

        const filterCatalogue = () => {
            const query = searchInput.value.trim().toLowerCase();
            const total = items.length;
            let visibleCount = 0;

            items.forEach((item) => {
                const title = (item.getAttribute('data-book-title') || '').toLowerCase();
                const author = (item.getAttribute('data-book-author') || '').toLowerCase();
                const visible = !query || title.includes(query) || author.includes(query);

                item.classList.toggle('d-none', !visible);
                if (visible) {
                    visibleCount += 1;
                }
            });

            if (countEl) {
                const noun = total === 1 ? 'book' : 'books';
                countEl.textContent = visibleCount === total
                    ? `Showing ${total} ${noun}`
                    : `Showing ${visibleCount} of ${total} ${noun}`;
            }

            if (noResults) {
                noResults.classList.toggle('d-none', !(items.length > 0 && visibleCount === 0));
            }
        };

        filterCatalogue();
        searchInput.addEventListener('input', filterCatalogue);

        clearButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                searchInput.value = '';
                filterCatalogue();
                searchInput.focus();
            });
        });
    },

    /**
     * Filter club library books and loans with live result counts,
     * and safely populate the Return / Mark Lost confirmation modal.
     */
    initLibraryManagement() {
        const bookSearch = document.querySelector('[data-library-books-search]');
        const bookClearBtns = document.querySelectorAll('[data-library-books-clear]');
        const bookItems = Array.from(document.querySelectorAll('[data-library-book-item]'));
        const bookNoResults = document.getElementById('libraryBooksNoResults');
        const bookCountEl = document.getElementById('libraryBooksResultCount');

        if (bookSearch && bookItems.length) {
            const filterBooks = () => {
                const query = bookSearch.value.trim().toLowerCase();
                const total = bookItems.length;
                let visibleCount = 0;

                bookItems.forEach((item) => {
                    const title = (item.getAttribute('data-book-title') || '').toLowerCase();
                    const author = (item.getAttribute('data-book-author') || '').toLowerCase();
                    const visible = !query || title.includes(query) || author.includes(query);

                    item.classList.toggle('d-none', !visible);
                    if (visible) {
                        visibleCount += 1;
                    }
                });

                if (bookCountEl) {
                    const noun = total === 1 ? 'book' : 'books';
                    bookCountEl.textContent = visibleCount === total
                        ? `Showing ${total} ${noun}`
                        : `Showing ${visibleCount} of ${total} ${noun}`;
                }

                if (bookNoResults) {
                    bookNoResults.classList.toggle('d-none', !(bookItems.length > 0 && visibleCount === 0));
                }
            };

            filterBooks();
            bookSearch.addEventListener('input', filterBooks);

            bookClearBtns.forEach((btn) => {
                btn.addEventListener('click', () => {
                    bookSearch.value = '';
                    filterBooks();
                    bookSearch.focus();
                });
            });
        }

        const loanSearch = document.querySelector('[data-library-loans-search]');
        const loanClearBtns = document.querySelectorAll('[data-library-loans-clear]');
        const loanItems = Array.from(document.querySelectorAll('[data-library-loan-item]'));
        const loanNoResults = document.getElementById('libraryLoansNoResults');
        const loanCountEl = document.getElementById('libraryLoansResultCount');

        if (loanSearch && loanItems.length) {
            const filterLoans = () => {
                const query = loanSearch.value.trim().toLowerCase();
                const total = loanItems.length;
                let visibleCount = 0;

                loanItems.forEach((item) => {
                    const borrower = (item.getAttribute('data-loan-borrower') || '').toLowerCase();
                    const book = (item.getAttribute('data-loan-book') || '').toLowerCase();
                    const visible = !query || borrower.includes(query) || book.includes(query);

                    item.classList.toggle('d-none', !visible);
                    if (visible) {
                        visibleCount += 1;
                    }
                });

                if (loanCountEl) {
                    const noun = total === 1 ? 'loan' : 'loans';
                    loanCountEl.textContent = visibleCount === total
                        ? `Showing ${total} ${noun}`
                        : `Showing ${visibleCount} of ${total} ${noun}`;
                }

                if (loanNoResults) {
                    loanNoResults.classList.toggle('d-none', !(loanItems.length > 0 && visibleCount === 0));
                }
            };

            filterLoans();
            loanSearch.addEventListener('input', filterLoans);

            loanClearBtns.forEach((btn) => {
                btn.addEventListener('click', () => {
                    loanSearch.value = '';
                    filterLoans();
                    loanSearch.focus();
                });
            });
        }

        const actionModal = document.getElementById('libraryLoanActionModal');
        const actionForm = document.getElementById('libraryLoanActionForm');
        const actionTitleEl = document.getElementById('libraryLoanActionModalLabel');
        const actionMsgEl = document.getElementById('libraryLoanActionMessage');
        const actionNoteEl = document.getElementById('libraryLoanActionNote');
        const actionSubmitBtn = document.getElementById('libraryLoanActionSubmit');
        const actionButtons = document.querySelectorAll('[data-loan-action-btn]');

        const isValidSameOriginUrl = (rawUrl) => {
            if (!rawUrl) {
                return false;
            }
            const trimmed = rawUrl.trim();
            if (!trimmed || trimmed === '#' || trimmed.startsWith('#') || trimmed.startsWith('//')) {
                return false;
            }
            try {
                const parsed = new URL(trimmed, window.location.href);
                if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
                    return false;
                }
                return parsed.origin === window.location.origin;
            } catch (err) {
                return false;
            }
        };

        const resetLoanModal = () => {
            if (actionForm) {
                actionForm.setAttribute('action', '');
            }
            if (actionSubmitBtn) {
                actionSubmitBtn.disabled = true;
                actionSubmitBtn.textContent = 'Confirm';
                actionSubmitBtn.className = 'btn btn-primary';
            }
            if (actionTitleEl) {
                actionTitleEl.textContent = 'Update Loan';
            }
            if (actionMsgEl) {
                actionMsgEl.textContent = 'Are you sure you want to update this loan?';
            }
            if (actionNoteEl) {
                actionNoteEl.textContent = 'Loan availability will be updated by the backend.';
            }
        };

        if (actionModal && actionForm && actionSubmitBtn) {
            resetLoanModal();

            actionButtons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    const url = btn.getAttribute('data-action-url') || '';
                    const actionType = btn.getAttribute('data-action-type') || 'return';
                    const summary = (btn.getAttribute('data-loan-summary') || '').trim() || 'this loan';

                    if (isValidSameOriginUrl(url)) {
                        actionForm.setAttribute('action', url.trim());
                        actionSubmitBtn.disabled = false;
                        if (actionType === 'lost') {
                            if (actionTitleEl) {
                                actionTitleEl.textContent = 'Mark Copy as Lost';
                            }
                            if (actionMsgEl) {
                                actionMsgEl.textContent = `Are you sure you want to mark ${summary} as lost?`;
                            }
                            if (actionNoteEl) {
                                actionNoteEl.textContent = 'This closes the open loan and marks the copy as lost.';
                            }
                            actionSubmitBtn.textContent = 'Mark as Lost';
                            actionSubmitBtn.className = 'btn btn-danger';
                        } else {
                            if (actionTitleEl) {
                                actionTitleEl.textContent = 'Return Book Copy';
                            }
                            if (actionMsgEl) {
                                actionMsgEl.textContent = `Confirm return of ${summary}?`;
                            }
                            if (actionNoteEl) {
                                actionNoteEl.textContent = 'Returning this copy makes it available for borrowing again.';
                            }
                            actionSubmitBtn.textContent = 'Confirm Return';
                            actionSubmitBtn.className = 'btn-app-primary';
                        }
                    } else {
                        resetLoanModal();
                    }
                });
            });

            actionForm.addEventListener('submit', (event) => {
                const actionUrl = actionForm.getAttribute('action') || '';
                if (actionSubmitBtn.disabled || !isValidSameOriginUrl(actionUrl)) {
                    event.preventDefault();
                }
            });

            actionModal.addEventListener('hidden.bs.modal', resetLoanModal);
        }
    },

    /**
     * Filter club programs by title with live result count and safe delete modal handling.
     */
    initManagePrograms() {
        const searchInput = document.querySelector('[data-manage-programs-search]');
        const clearButtons = document.querySelectorAll('[data-manage-programs-clear]');
        const items = Array.from(document.querySelectorAll('[data-manage-program-item]'));
        const noResults = document.getElementById('manageProgramsNoResults');
        const resultCountEl = document.getElementById('manageProgramsResultCount');

        if (searchInput && items.length) {
            const filterPrograms = () => {
                const query = searchInput.value.trim().toLowerCase();
                const totalCount = items.length;
                let visibleCount = 0;

                items.forEach((item) => {
                    const title = (item.getAttribute('data-program-title') || '').toLowerCase();
                    const visible = !query || title.includes(query);

                    item.classList.toggle('d-none', !visible);
                    if (visible) {
                        visibleCount += 1;
                    }
                });

                if (resultCountEl) {
                    const noun = totalCount === 1 ? 'program' : 'programs';
                    resultCountEl.textContent = visibleCount === totalCount
                        ? `Showing ${totalCount} ${noun}`
                        : `Showing ${visibleCount} of ${totalCount} ${noun}`;
                }

                if (noResults) {
                    noResults.classList.toggle('d-none', !(items.length > 0 && visibleCount === 0));
                }
            };

            filterPrograms();
            searchInput.addEventListener('input', filterPrograms);

            clearButtons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    searchInput.value = '';
                    filterPrograms();
                    searchInput.focus();
                });
            });
        }

        const deleteModal = document.getElementById('deleteProgramModal');
        const deleteForm = document.getElementById('deleteProgramForm');
        const deleteTitleEl = document.getElementById('deleteProgramTitle');
        const deleteSubmitBtn = document.getElementById('deleteProgramSubmit');
        const deleteButtons = document.querySelectorAll('[data-delete-program-btn]');
        const defaultTitle = 'this program';

        const isValidSameOriginUrl = (rawUrl) => {
            if (!rawUrl) {
                return false;
            }
            const trimmed = rawUrl.trim();
            if (!trimmed || trimmed === '#' || trimmed.startsWith('#') || trimmed.startsWith('//')) {
                return false;
            }
            try {
                const parsed = new URL(trimmed, window.location.href);
                if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
                    return false;
                }
                return parsed.origin === window.location.origin;
            } catch (err) {
                return false;
            }
        };

        const resetDeleteModal = () => {
            if (deleteForm) {
                deleteForm.setAttribute('action', '');
            }
            if (deleteSubmitBtn) {
                deleteSubmitBtn.disabled = true;
            }
            if (deleteTitleEl) {
                deleteTitleEl.textContent = defaultTitle;
            }
        };

        if (deleteModal && deleteForm && deleteSubmitBtn) {
            resetDeleteModal();

            deleteButtons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    const url = btn.getAttribute('data-delete-url') || '';
                    const title = (btn.getAttribute('data-program-title') || '').trim() || defaultTitle;

                    if (isValidSameOriginUrl(url)) {
                        deleteForm.setAttribute('action', url.trim());
                        deleteSubmitBtn.disabled = false;
                        if (deleteTitleEl) {
                            deleteTitleEl.textContent = title;
                        }
                    } else {
                        resetDeleteModal();
                    }
                });
            });

            deleteForm.addEventListener('submit', (event) => {
                const actionUrl = deleteForm.getAttribute('action') || '';
                if (deleteSubmitBtn.disabled || !isValidSameOriginUrl(actionUrl)) {
                    event.preventDefault();
                }
            });

            deleteModal.addEventListener('hidden.bs.modal', resetDeleteModal);
        }
    },

    /**
     * Filter club officer history by name, university ID, and role,
     * and safely populate the End Appointment confirmation modal.
     */
    initClubOfficers() {
        const searchInput = document.querySelector('[data-officer-history-search]');
        const roleSelect = document.querySelector('[data-officer-history-role]');
        const clearButtons = document.querySelectorAll('[data-officer-history-clear]');
        const items = Array.from(document.querySelectorAll('[data-officer-history-item]'));
        const noResults = document.getElementById('officerHistoryNoResults');
        const resultCountEl = document.getElementById('officerHistoryResultCount');

        if ((searchInput || roleSelect) && items.length) {
            const filterHistory = () => {
                const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
                const role = roleSelect ? roleSelect.value.toLowerCase() : 'all';
                const totalCount = items.length;
                let visibleCount = 0;

                items.forEach((item) => {
                    const name = (item.getAttribute('data-officer-name') || '').toLowerCase();
                    const uid = (item.getAttribute('data-officer-uid') || '').toLowerCase();
                    const itemRole = (item.getAttribute('data-officer-role') || '').toLowerCase();

                    const matchesQuery = !query || name.includes(query) || uid.includes(query);
                    const matchesRole = role === 'all' || itemRole === role;
                    const visible = matchesQuery && matchesRole;

                    item.classList.toggle('d-none', !visible);
                    if (visible) {
                        visibleCount += 1;
                    }
                });

                if (resultCountEl) {
                    const noun = totalCount === 1 ? 'record' : 'records';
                    resultCountEl.textContent = visibleCount === totalCount
                        ? `Showing ${totalCount} ${noun}`
                        : `Showing ${visibleCount} of ${totalCount} ${noun}`;
                }

                if (noResults) {
                    noResults.classList.toggle('d-none', !(items.length > 0 && visibleCount === 0));
                }
            };

            filterHistory();

            if (searchInput) {
                searchInput.addEventListener('input', filterHistory);
            }
            if (roleSelect) {
                roleSelect.addEventListener('change', filterHistory);
            }

            clearButtons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    if (searchInput) {
                        searchInput.value = '';
                    }
                    if (roleSelect) {
                        roleSelect.value = 'all';
                    }
                    filterHistory();
                    if (searchInput) {
                        searchInput.focus();
                    }
                });
            });
        }

        const endModal = document.getElementById('endOfficerModal');
        const endForm = document.getElementById('endOfficerForm');
        const endNameEl = document.getElementById('endOfficerName');
        const endRoleEl = document.getElementById('endOfficerRole');
        const endSubmitBtn = document.getElementById('endOfficerSubmit');
        const endButtons = document.querySelectorAll('[data-end-officer-btn]');

        const isValidSameOriginUrl = (rawUrl) => {
            if (!rawUrl) {
                return false;
            }
            const trimmed = rawUrl.trim();
            if (!trimmed || trimmed === '#' || trimmed.startsWith('#') || trimmed.startsWith('//')) {
                return false;
            }
            try {
                const parsed = new URL(trimmed, window.location.href);
                if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
                    return false;
                }
                return parsed.origin === window.location.origin;
            } catch (err) {
                return false;
            }
        };

        const resetEndModal = () => {
            if (endForm) {
                endForm.setAttribute('action', '');
                endForm.removeAttribute('aria-busy');
            }
            if (endSubmitBtn) {
                endSubmitBtn.disabled = true;
            }
            if (endNameEl) {
                endNameEl.textContent = 'this student';
            }
            if (endRoleEl) {
                endRoleEl.textContent = 'officer';
            }
        };

        if (endModal && endForm && endSubmitBtn) {
            let isSubmitting = false;
            resetEndModal();

            endButtons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    const url = btn.getAttribute('data-end-url') || '';
                    const officerName = (btn.getAttribute('data-officer-name') || '').trim() || 'this student';
                    const officerRole = (btn.getAttribute('data-officer-role') || '').trim() || 'officer';

                    if (isValidSameOriginUrl(url)) {
                        endForm.setAttribute('action', url.trim());
                        endSubmitBtn.disabled = false;
                        if (endNameEl) {
                            endNameEl.textContent = officerName;
                        }
                        if (endRoleEl) {
                            endRoleEl.textContent = officerRole;
                        }
                    } else {
                        resetEndModal();
                    }
                });
            });

            endForm.addEventListener('submit', (event) => {
                const actionUrl = endForm.getAttribute('action') || '';
                if (isSubmitting || endSubmitBtn.disabled || !isValidSameOriginUrl(actionUrl)) {
                    event.preventDefault();
                    return;
                }
                isSubmitting = true;
                endForm.setAttribute('aria-busy', 'true');
                window.setTimeout(() => {
                    endSubmitBtn.disabled = true;
                }, 0);
            });

            endModal.addEventListener('hidden.bs.modal', () => {
                isSubmitting = false;
                resetEndModal();
            });
        }
    },

    /**
     * Handle Create/Edit Club Profile short_description counter and logo upload validation/preview.
     */
    initClubForm() {
        const form = document.querySelector('[data-club-form]');
        if (!form) {
            return;
        }

        const shortDesc = document.getElementById('id_short_description');
        const counter = document.getElementById('id_short_description_counter');
        const shortDescClientError = document.getElementById('id_short_description_client_error');
        const shortDescServerError = document.getElementById('id_short_description_error');
        const submitBtn = document.getElementById('clubFormSubmitBtn') || form.querySelector('button[type="submit"]');
        let isSubmitting = false;

        const clearServerError = (field, serverErrorEl) => {
            if (serverErrorEl) {
                serverErrorEl.textContent = '';
                serverErrorEl.classList.remove('d-block');
                serverErrorEl.classList.add('d-none');
            }
            if (field) {
                field.classList.remove('is-invalid');
                field.removeAttribute('aria-invalid');
            }
        };

        const nameInput = document.getElementById('id_name');
        const nameServerError = document.getElementById('id_name_error');
        if (nameInput && nameServerError) {
            nameInput.addEventListener('input', () => clearServerError(nameInput, nameServerError));
        }

        const categorySelect = document.getElementById('id_category');
        const categoryServerError = document.getElementById('id_category_error');
        if (categorySelect && categoryServerError) {
            categorySelect.addEventListener('change', () => clearServerError(categorySelect, categoryServerError));
        }

        if (shortDesc && counter) {
            const maxLen = Number(shortDesc.getAttribute('maxlength')) || 200;

            const updateShortDesc = (clearServer = false) => {
                const len = shortDesc.value.length;
                counter.textContent = `${len} / ${maxLen}`;
                if (clearServer) {
                    clearServerError(shortDesc, shortDescServerError);
                }
                if (len > maxLen) {
                    shortDesc.setCustomValidity(`Short description must not exceed ${maxLen} characters.`);
                    shortDesc.classList.add('is-invalid');
                    shortDesc.setAttribute('aria-invalid', 'true');
                    if (shortDescClientError) {
                        shortDescClientError.textContent = `Short description must not exceed ${maxLen} characters (currently ${len}).`;
                        shortDescClientError.classList.remove('d-none');
                        shortDescClientError.classList.add('d-block');
                    }
                } else {
                    shortDesc.setCustomValidity('');
                    if (shortDescClientError) {
                        shortDescClientError.textContent = '';
                        shortDescClientError.classList.remove('d-block');
                        shortDescClientError.classList.add('d-none');
                    }
                    if (clearServer || !shortDescServerError || shortDescServerError.classList.contains('d-none')) {
                        shortDesc.classList.remove('is-invalid');
                        shortDesc.removeAttribute('aria-invalid');
                    }
                }
            };

            updateShortDesc(false);
            shortDesc.addEventListener('input', () => updateShortDesc(true));
        }

        const logoInput = document.getElementById('id_logo');
        const logoClientError = document.getElementById('id_logo_client_error');
        const logoServerError = document.getElementById('id_logo_error');
        const previewWrap = document.getElementById('clubLogoPreviewWrap');
        const previewImg = document.getElementById('clubLogoPreviewImg');
        let activeObjectUrl = null;

        if (logoInput) {
            const maxBytes = Number(logoInput.getAttribute('data-max-size-bytes')) || 1048576;
            const allowedMimeTypes = ['image/png', 'image/jpeg'];
            const allowedExtensions = ['.png', '.jpg', '.jpeg'];

            const clearPreview = () => {
                if (activeObjectUrl) {
                    URL.revokeObjectURL(activeObjectUrl);
                    activeObjectUrl = null;
                }
                if (previewImg) {
                    previewImg.removeAttribute('src');
                }
                if (previewWrap) {
                    previewWrap.classList.add('d-none');
                }
            };

            const setLogoError = (message) => {
                logoInput.setCustomValidity('');
                if (message) {
                    logoInput.classList.add('is-invalid');
                    logoInput.setAttribute('aria-invalid', 'true');
                    if (logoClientError) {
                        logoClientError.textContent = message;
                        logoClientError.classList.remove('d-none');
                        logoClientError.classList.add('d-block');
                    }
                    clearPreview();
                } else {
                    clearServerError(logoInput, logoServerError);
                    if (logoClientError) {
                        logoClientError.textContent = '';
                        logoClientError.classList.remove('d-block');
                        logoClientError.classList.add('d-none');
                    }
                }
            };

            logoInput.addEventListener('change', () => {
                clearServerError(logoInput, logoServerError);
                const file = logoInput.files && logoInput.files[0];
                if (!file) {
                    setLogoError('');
                    clearPreview();
                    return;
                }

                const lowerName = file.name.toLowerCase();
                const validExt = allowedExtensions.some((ext) => lowerName.endsWith(ext));
                const validMime = !file.type || allowedMimeTypes.includes(file.type);

                if (!validExt || !validMime) {
                    logoInput.value = '';
                    setLogoError('Please select a PNG or JPG/JPEG image file.');
                    return;
                }

                if (file.size > maxBytes) {
                    logoInput.value = '';
                    setLogoError('The selected logo exceeds the 1 MB maximum file size.');
                    return;
                }

                setLogoError('');
                clearPreview();
                if (previewWrap && previewImg) {
                    activeObjectUrl = URL.createObjectURL(file);
                    previewImg.src = activeObjectUrl;
                    previewWrap.classList.remove('d-none');
                }
            });
        }

        form.addEventListener('submit', (event) => {
            if (isSubmitting) {
                event.preventDefault();
                return;
            }
            if (logoInput && (!logoInput.files || !logoInput.files.length)) {
                logoInput.setCustomValidity('');
            }
            if (!form.checkValidity()) {
                return;
            }
            isSubmitting = true;
            if (submitBtn) {
                submitBtn.disabled = true;
            }
        });
    },

    /**
     * Filter club oversight directory by name, active/inactive status, and category,
     * and safely populate the activate/deactivate confirmation modal.
     */
    initManageClubs() {
        const searchInput = document.querySelector('[data-manage-clubs-search]');
        const statusSelect = document.querySelector('[data-manage-clubs-status]');
        const categorySelect = document.querySelector('[data-manage-clubs-category]');
        const clearButtons = document.querySelectorAll('[data-manage-clubs-clear]');
        const items = Array.from(document.querySelectorAll('[data-manage-club-item]'));
        const noResults = document.getElementById('manageClubsNoResults');

        if ((searchInput || statusSelect || categorySelect) && items.length) {
            const filterClubs = () => {
                const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
                const status = statusSelect ? statusSelect.value.toLowerCase() : 'all';
                const category = categorySelect ? categorySelect.value.toLowerCase() : 'all';
                let visibleCount = 0;

                items.forEach((item) => {
                    const name = (item.getAttribute('data-club-name') || '').toLowerCase();
                    const itemStatus = (item.getAttribute('data-club-status') || '').toLowerCase();
                    const itemCategory = (item.getAttribute('data-club-category') || '').toLowerCase();

                    const matchesQuery = !query || name.includes(query);
                    const matchesStatus = status === 'all' || itemStatus === status;
                    const matchesCategory = category === 'all' || itemCategory === category;
                    const visible = matchesQuery && matchesStatus && matchesCategory;

                    item.classList.toggle('d-none', !visible);
                    if (visible) {
                        visibleCount += 1;
                    }
                });

                if (noResults) {
                    noResults.classList.toggle('d-none', !(items.length > 0 && visibleCount === 0));
                }
            };

            if (searchInput) {
                searchInput.addEventListener('input', filterClubs);
            }
            if (statusSelect) {
                statusSelect.addEventListener('change', filterClubs);
            }
            if (categorySelect) {
                categorySelect.addEventListener('change', filterClubs);
            }

            clearButtons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    if (searchInput) {
                        searchInput.value = '';
                    }
                    if (statusSelect) {
                        statusSelect.value = 'all';
                    }
                    if (categorySelect) {
                        categorySelect.value = 'all';
                    }
                    filterClubs();
                    if (searchInput) {
                        searchInput.focus();
                    }
                });
            });
        }

        const toggleModal = document.getElementById('toggleClubStatusModal');
        const toggleForm = document.getElementById('toggleClubStatusForm');
        const toggleTitleEl = document.getElementById('toggleClubStatusModalLabel');
        const toggleActionEl = document.getElementById('toggleClubStatusAction');
        const toggleNameEl = document.getElementById('toggleClubStatusName');
        const toggleDeactivateWarning = document.getElementById('toggleClubDeactivateWarning');
        const toggleActivateNote = document.getElementById('toggleClubActivateNote');
        const toggleSubmitBtn = document.getElementById('toggleClubStatusSubmit');
        const toggleButtons = document.querySelectorAll('[data-toggle-club-btn]');
        let isToggling = false;

        const resetToggleModal = () => {
            isToggling = false;
            if (toggleForm) {
                toggleForm.setAttribute('action', '');
            }
            if (toggleSubmitBtn) {
                toggleSubmitBtn.disabled = true;
                toggleSubmitBtn.textContent = 'Confirm';
                toggleSubmitBtn.className = 'btn btn-primary';
            }
            if (toggleTitleEl) {
                toggleTitleEl.textContent = 'Update Club Status';
            }
            if (toggleActionEl) {
                toggleActionEl.textContent = 'Are you sure you want to update the status of';
            }
            if (toggleNameEl) {
                toggleNameEl.textContent = 'this club';
            }
            if (toggleDeactivateWarning) {
                toggleDeactivateWarning.classList.add('d-none');
            }
            if (toggleActivateNote) {
                toggleActivateNote.classList.add('d-none');
            }
        };

        if (toggleModal && toggleForm && toggleSubmitBtn) {
            resetToggleModal();

            toggleButtons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    const url = btn.getAttribute('data-toggle-url') || '';
                    const clubName = (btn.getAttribute('data-club-name') || '').trim() || 'this club';
                    const isActive = btn.getAttribute('data-club-active') === 'true';

                    if (this.isValidSameOriginUrl(url)) {
                        isToggling = false;
                        toggleForm.setAttribute('action', url.trim());
                        toggleSubmitBtn.disabled = false;
                        if (toggleTitleEl) {
                            toggleTitleEl.textContent = isActive ? 'Deactivate Club' : 'Activate Club';
                        }
                        if (toggleActionEl) {
                            toggleActionEl.textContent = isActive
                                ? 'Are you sure you want to deactivate'
                                : 'Are you sure you want to reactivate';
                        }
                        if (toggleNameEl) {
                            toggleNameEl.textContent = clubName;
                        }
                        if (toggleDeactivateWarning) {
                            toggleDeactivateWarning.classList.toggle('d-none', !isActive);
                        }
                        if (toggleActivateNote) {
                            toggleActivateNote.classList.toggle('d-none', isActive);
                        }
                        toggleSubmitBtn.textContent = isActive ? 'Deactivate Club' : 'Activate Club';
                        toggleSubmitBtn.className = isActive ? 'btn btn-danger' : 'btn-app-primary';
                    } else {
                        resetToggleModal();
                    }
                });
            });

            toggleForm.addEventListener('submit', (event) => {
                const actionUrl = toggleForm.getAttribute('action') || '';
                if (isToggling || toggleSubmitBtn.disabled || !this.isValidSameOriginUrl(actionUrl)) {
                    event.preventDefault();
                    return;
                }
                isToggling = true;
                toggleSubmitBtn.disabled = true;
            });

            toggleModal.addEventListener('hidden.bs.modal', resetToggleModal);
        }
    },

    /**
     * Validate FR-23 announcement create/edit form fields (required, radio groups,
     * checkboxes per Django field requirements, maxlength, and widget-ID error lookup)
     * and prevent duplicate submissions.
     */
    initAnnouncementForm() {
        const form = document.querySelector('#announcementForm[data-announcement-form]');
        if (!form) {
            return;
        }

        const submitBtn = document.getElementById('announcementFormSubmitBtn');
        const fieldWrappers = Array.from(form.querySelectorAll('[data-announcement-field]'));
        let isSubmitting = false;

        const clearErrorsById = (errorBaseId, controls) => {
            if (errorBaseId) {
                const clientError = document.getElementById(`${errorBaseId}_client_error`);
                const serverError = document.getElementById(`${errorBaseId}_error`);
                if (clientError) {
                    clientError.textContent = '';
                    clientError.classList.remove('d-block');
                    clientError.classList.add('d-none');
                }
                if (serverError) {
                    serverError.textContent = '';
                    serverError.classList.remove('d-block');
                    serverError.classList.add('d-none');
                }
            }
            controls.forEach((ctrl) => {
                ctrl.classList.remove('is-invalid');
                ctrl.removeAttribute('aria-invalid');
            });
        };

        const setErrorsById = (errorBaseId, controls, message) => {
            controls.forEach((ctrl) => {
                ctrl.classList.add('is-invalid');
                ctrl.setAttribute('aria-invalid', 'true');
            });
            if (errorBaseId) {
                const clientError = document.getElementById(`${errorBaseId}_client_error`);
                if (clientError) {
                    clientError.textContent = message;
                    clientError.classList.remove('d-none');
                    clientError.classList.add('d-block');
                }
            }
        };

        const buildFieldGroups = () => {
            if (fieldWrappers.length) {
                return fieldWrappers.map((wrapper) => {
                    const errorBaseId = wrapper.getAttribute('data-field-id') || '';
                    const djangoRequired = wrapper.getAttribute('data-field-required') === 'true';
                    const controls = Array.from(wrapper.querySelectorAll('input:not([type="hidden"]), textarea, select'));
                    return { errorBaseId, djangoRequired, controls };
                }).filter((group) => group.controls.length > 0);
            }

            const fallbackControls = Array.from(form.querySelectorAll('input:not([type="hidden"]), textarea, select'));
            const radioGroups = new Map();
            const groups = [];

            fallbackControls.forEach((ctrl) => {
                if (ctrl.type === 'radio' && ctrl.name) {
                    if (!radioGroups.has(ctrl.name)) {
                        const group = { errorBaseId: ctrl.id || '', djangoRequired: ctrl.hasAttribute('required'), controls: [] };
                        radioGroups.set(ctrl.name, group);
                        groups.push(group);
                    }
                    const group = radioGroups.get(ctrl.name);
                    group.controls.push(ctrl);
                    if (ctrl.hasAttribute('required')) {
                        group.djangoRequired = true;
                    }
                } else {
                    groups.push({
                        errorBaseId: ctrl.id || '',
                        djangoRequired: ctrl.hasAttribute('required'),
                        controls: [ctrl]
                    });
                }
            });

            return groups;
        };

        const groups = buildFieldGroups();

        const validateGroup = (group) => {
            const { errorBaseId, djangoRequired, controls } = group;
            const enabledControls = controls.filter((c) => !c.disabled);
            if (!enabledControls.length) {
                return { valid: true, focusTarget: null };
            }

            const allRadios = enabledControls.every((c) => c.type === 'radio');
            if (allRadios) {
                const isRequired = djangoRequired || enabledControls.some((c) => c.hasAttribute('required'));
                const anyChecked = enabledControls.some((c) => c.checked);
                if (isRequired && !anyChecked) {
                    setErrorsById(errorBaseId || enabledControls[0].id, enabledControls, 'Please select an option.');
                    return { valid: false, focusTarget: enabledControls[0] };
                }
                return { valid: true, focusTarget: null };
            }

            const allCheckboxes = enabledControls.every((c) => c.type === 'checkbox');
            if (allCheckboxes) {
                const isRequired = djangoRequired || (enabledControls.length === 1 && enabledControls[0].hasAttribute('required'));
                const anyChecked = enabledControls.some((c) => c.checked);
                if (isRequired && !anyChecked) {
                    setErrorsById(errorBaseId || enabledControls[0].id, enabledControls, 'This selection is required.');
                    return { valid: false, focusTarget: enabledControls[0] };
                }
                return { valid: true, focusTarget: null };
            }

            const primary = enabledControls[0];
            const baseId = errorBaseId || primary.id;
            const isRequired = djangoRequired || primary.hasAttribute('required');
            const maxLength = Number(primary.getAttribute('maxlength')) || 0;

            if (isRequired && !primary.value.trim()) {
                setErrorsById(baseId, [primary], 'This field is required.');
                return { valid: false, focusTarget: primary };
            }
            if (maxLength > 0 && primary.value.length > maxLength) {
                setErrorsById(baseId, [primary], `Must not exceed ${maxLength} characters.`);
                return { valid: false, focusTarget: primary };
            }

            return { valid: true, focusTarget: null };
        };

        groups.forEach((group) => {
            group.controls.forEach((ctrl) => {
                const eventName = ctrl.tagName === 'SELECT' || ctrl.type === 'checkbox' || ctrl.type === 'radio' ? 'change' : 'input';
                ctrl.addEventListener(eventName, () => {
                    clearErrorsById(group.errorBaseId || ctrl.id, group.controls);
                });
            });
        });

        form.addEventListener('submit', (event) => {
            if (isSubmitting) {
                event.preventDefault();
                return;
            }

            let firstInvalidFocus = null;
            groups.forEach((group) => {
                const result = validateGroup(group);
                if (!result.valid && !firstInvalidFocus) {
                    firstInvalidFocus = result.focusTarget;
                }
            });

            if (firstInvalidFocus) {
                event.preventDefault();
                firstInvalidFocus.focus();
                return;
            }

            isSubmitting = true;
            if (submitBtn) {
                submitBtn.disabled = true;
            }
        });
    },

    /**
     * Filter club announcements by title and status, and populate delete confirmation modal.
     */
    initManageAnnouncements() {
        const searchInput = document.querySelector('[data-manage-announcements-search]');
        const statusSelect = document.querySelector('[data-manage-announcements-status]');
        const clearButtons = document.querySelectorAll('[data-manage-announcements-clear]');
        const items = Array.from(document.querySelectorAll('[data-manage-announcement-item]'));
        const noResults = document.getElementById('manageAnnouncementsNoResults');

        if ((searchInput || statusSelect) && items.length) {
            const filterAnnouncements = () => {
                const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
                const status = statusSelect ? statusSelect.value.toLowerCase() : 'all';
                let visibleCount = 0;

                items.forEach((item) => {
                    const title = (item.getAttribute('data-announcement-title') || '').toLowerCase();
                    const itemStatus = (item.getAttribute('data-announcement-status') || '').toLowerCase();

                    const matchesQuery = !query || title.includes(query);
                    const matchesStatus = status === 'all' || itemStatus === status;
                    const visible = matchesQuery && matchesStatus;

                    item.classList.toggle('d-none', !visible);
                    if (visible) {
                        visibleCount += 1;
                    }
                });

                if (noResults) {
                    noResults.classList.toggle('d-none', !(items.length > 0 && visibleCount === 0));
                }
            };

            if (searchInput) {
                searchInput.addEventListener('input', filterAnnouncements);
            }
            if (statusSelect) {
                statusSelect.addEventListener('change', filterAnnouncements);
            }

            clearButtons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    if (searchInput) {
                        searchInput.value = '';
                    }
                    if (statusSelect) {
                        statusSelect.value = 'all';
                    }
                    filterAnnouncements();
                    if (searchInput) {
                        searchInput.focus();
                    }
                });
            });
        }

        const deleteModal = document.getElementById('deleteAnnouncementModal');
        const deleteForm = document.getElementById('deleteAnnouncementForm');
        const deleteTitleEl = document.getElementById('deleteAnnouncementTitle');
        const deleteSubmitBtn = document.getElementById('deleteAnnouncementSubmit');
        const deleteButtons = document.querySelectorAll('[data-delete-announcement-btn]');
        const defaultTitle = 'this announcement';

        const isValidDeleteUrl = (rawUrl) => {
            if (!rawUrl) {
                return false;
            }
            const trimmed = rawUrl.trim();
            if (!trimmed || trimmed === '#' || trimmed.startsWith('#') || trimmed.startsWith('//')) {
                return false;
            }
            try {
                const parsed = new URL(trimmed, window.location.href);
                if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
                    return false;
                }
                return parsed.origin === window.location.origin;
            } catch (err) {
                return false;
            }
        };

        const resetDeleteModal = () => {
            if (deleteForm) {
                deleteForm.setAttribute('action', '');
            }
            if (deleteSubmitBtn) {
                deleteSubmitBtn.disabled = true;
            }
            if (deleteTitleEl) {
                deleteTitleEl.textContent = defaultTitle;
            }
        };

        if (deleteModal && deleteForm && deleteSubmitBtn) {
            resetDeleteModal();

            deleteButtons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    const url = btn.getAttribute('data-delete-url') || '';
                    const title = (btn.getAttribute('data-announcement-title') || '').trim() || defaultTitle;

                    if (isValidDeleteUrl(url)) {
                        deleteForm.setAttribute('action', url.trim());
                        deleteSubmitBtn.disabled = false;
                        if (deleteTitleEl) {
                            deleteTitleEl.textContent = title;
                        }
                    } else {
                        resetDeleteModal();
                    }
                });
            });

            deleteForm.addEventListener('submit', (event) => {
                const actionUrl = deleteForm.getAttribute('action') || '';
                if (deleteSubmitBtn.disabled || !isValidDeleteUrl(actionUrl)) {
                    event.preventDefault();
                }
            });

            deleteModal.addEventListener('hidden.bs.modal', resetDeleteModal);
        }
    },

    /**
     * Filter event attendance records by student name, university ID, and attendance status,
     * and handle FR-22 Record / Correct Attendance modal with CSRF POST and duplicate-submission guard.
     */
    initAttendanceManagement() {
        const searchInput = document.querySelector('[data-attendance-search]');
        const statusSelect = document.querySelector('[data-attendance-status]');
        const clearButtons = document.querySelectorAll('[data-attendance-clear]');
        const items = Array.from(document.querySelectorAll('[data-attendance-item]'));
        const noResults = document.getElementById('attendanceNoResults');

        if ((searchInput || statusSelect) && items.length) {
            const filterAttendance = () => {
                const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
                const status = statusSelect ? statusSelect.value.toLowerCase() : 'all';
                let visibleCount = 0;

                items.forEach((item) => {
                    const name = (item.getAttribute('data-student-name') || '').toLowerCase();
                    const uid = (item.getAttribute('data-university-id') || '').toLowerCase();
                    const itemStatus = (item.getAttribute('data-status') || '').toLowerCase();

                    const matchesQuery = !query || name.includes(query) || uid.includes(query);
                    const matchesStatus = status === 'all' || itemStatus === status;
                    const visible = matchesQuery && matchesStatus;

                    item.classList.toggle('d-none', !visible);
                    if (visible) {
                        visibleCount += 1;
                    }
                });

                if (noResults) {
                    noResults.classList.toggle('d-none', !(items.length > 0 && visibleCount === 0));
                }
            };

            if (searchInput) {
                searchInput.addEventListener('input', filterAttendance);
            }
            if (statusSelect) {
                statusSelect.addEventListener('change', filterAttendance);
            }

            clearButtons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    if (searchInput) {
                        searchInput.value = '';
                    }
                    if (statusSelect) {
                        statusSelect.value = 'all';
                    }
                    filterAttendance();
                    if (searchInput) {
                        searchInput.focus();
                    }
                });
            });
        }

        const modal = document.getElementById('attendanceActionModal');
        const form = document.getElementById('attendanceActionForm');
        const modalTitle = document.getElementById('attendanceActionModalLabel');
        const studentNameEl = document.getElementById('attendanceModalStudentName');
        const universityIdEl = document.getElementById('attendanceModalUniversityId');
        const statusInput = document.getElementById('id_attendance_status');
        const statusErrorEl = document.getElementById('id_attendance_status_client_error');
        const submitBtn = document.getElementById('attendanceActionSubmit');
        const actionButtons = document.querySelectorAll('[data-attendance-action-btn]');
        let isSubmitting = false;

        const clearModalStatusError = () => {
            if (statusInput) {
                statusInput.classList.remove('is-invalid');
                statusInput.removeAttribute('aria-invalid');
            }
            if (statusErrorEl) {
                statusErrorEl.textContent = '';
                statusErrorEl.classList.remove('d-block');
                statusErrorEl.classList.add('d-none');
            }
        };

        const resetAttendanceModal = () => {
            isSubmitting = false;
            if (form) {
                form.setAttribute('action', '');
            }
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Save Attendance';
            }
            if (modalTitle) {
                modalTitle.textContent = 'Record Attendance';
            }
            if (studentNameEl) {
                studentNameEl.textContent = 'Student';
            }
            if (universityIdEl) {
                universityIdEl.textContent = 'University ID';
            }
            if (statusInput) {
                statusInput.value = 'present';
            }
            clearModalStatusError();
        };

        if (modal && form && submitBtn) {
            resetAttendanceModal();

            actionButtons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    const url = btn.getAttribute('data-record-url') || '';
                    const studentName = (btn.getAttribute('data-student-name') || '').trim() || 'Student';
                    const universityId = (btn.getAttribute('data-university-id') || '').trim() || 'Not provided';
                    const currentStatus = (btn.getAttribute('data-current-status') || 'not_marked').toLowerCase();
                    const isCorrection = currentStatus === 'present' || currentStatus === 'absent';

                    if (this.isValidSameOriginUrl(url)) {
                        isSubmitting = false;
                        form.setAttribute('action', url.trim());
                        submitBtn.disabled = false;
                        submitBtn.textContent = isCorrection ? 'Save Correction' : 'Record Attendance';
                        if (modalTitle) {
                            modalTitle.textContent = isCorrection ? 'Correct Attendance' : 'Record Attendance';
                        }
                        if (studentNameEl) {
                            studentNameEl.textContent = studentName;
                        }
                        if (universityIdEl) {
                            universityIdEl.textContent = universityId;
                        }
                        if (statusInput) {
                            statusInput.value = isCorrection ? currentStatus : 'present';
                        }
                        clearModalStatusError();
                    } else {
                        resetAttendanceModal();
                    }
                });
            });

            if (statusInput) {
                statusInput.addEventListener('change', clearModalStatusError);
            }

            form.addEventListener('submit', (event) => {
                const actionUrl = form.getAttribute('action') || '';
                const selectedStatus = statusInput ? statusInput.value.trim().toLowerCase() : '';
                if (isSubmitting || submitBtn.disabled || !this.isValidSameOriginUrl(actionUrl)) {
                    event.preventDefault();
                    return;
                }
                if (selectedStatus !== 'present' && selectedStatus !== 'absent') {
                    event.preventDefault();
                    if (statusInput) {
                        statusInput.classList.add('is-invalid');
                        statusInput.setAttribute('aria-invalid', 'true');
                        statusInput.focus();
                    }
                    if (statusErrorEl) {
                        statusErrorEl.textContent = 'Please select Present or Absent.';
                        statusErrorEl.classList.remove('d-none');
                        statusErrorEl.classList.add('d-block');
                    }
                    return;
                }
                isSubmitting = true;
                submitBtn.disabled = true;
            });

            modal.addEventListener('hidden.bs.modal', resetAttendanceModal);
        }
    },

    /**
     * Validate that a URL is a safe same-origin HTTP(S) path or URL.
     */
    isValidSameOriginUrl(rawUrl) {
        if (!rawUrl) {
            return false;
        }
        const trimmed = rawUrl.trim();
        if (!trimmed || trimmed === '#' || trimmed.startsWith('#') || trimmed.startsWith('//')) {
            return false;
        }
        try {
            const parsed = new URL(trimmed, window.location.href);
            if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
                return false;
            }
            return parsed.origin === window.location.origin;
        } catch (err) {
            return false;
        }
    },

    /**
     * Validate FR-21 event create/edit form (lengths, required fields, EAT future start, end > start)
     * and prevent duplicate submissions.
     */
    initEventForm() {
        const form = document.querySelector('#clubEventForm[data-event-form]');
        if (!form) {
            return;
        }

        const isEdit = form.getAttribute('data-is-edit') === 'true';
        const titleInput = document.getElementById('id_title');
        const locationInput = document.getElementById('id_location');
        const descriptionInput = document.getElementById('id_description');
        const startsAtInput = document.getElementById('id_starts_at');
        const endsAtInput = document.getElementById('id_ends_at');
        const visibilitySelect = document.getElementById('id_visibility');
        const programSelect = document.getElementById('id_program');
        const submitBtn = document.getElementById('eventFormSubmitBtn');

        let isSubmitting = false;

        const hasActiveServerError = (field) => {
            if (!field) {
                return false;
            }
            const serverError = document.getElementById(`${field.id}_error`);
            return Boolean(serverError && !serverError.classList.contains('d-none') && serverError.textContent.trim() !== '');
        };

        const setFieldError = (field, message) => {
            if (!field) {
                return;
            }
            const clientError = document.getElementById(`${field.id}_client_error`);
            field.classList.add('is-invalid');
            field.setAttribute('aria-invalid', 'true');
            if (clientError) {
                clientError.textContent = message;
                clientError.classList.remove('d-none');
                clientError.classList.add('d-block');
            }
        };

        const clearClientError = (field) => {
            if (!field) {
                return;
            }
            const clientError = document.getElementById(`${field.id}_client_error`);
            if (clientError) {
                clientError.textContent = '';
                clientError.classList.remove('d-block');
                clientError.classList.add('d-none');
            }
            if (!hasActiveServerError(field)) {
                field.classList.remove('is-invalid');
                field.removeAttribute('aria-invalid');
            }
        };

        const clearFieldError = (field) => {
            if (!field) {
                return;
            }
            const clientError = document.getElementById(`${field.id}_client_error`);
            const serverError = document.getElementById(`${field.id}_error`);
            if (clientError) {
                clientError.textContent = '';
                clientError.classList.remove('d-block');
                clientError.classList.add('d-none');
            }
            if (serverError) {
                serverError.textContent = '';
                serverError.classList.remove('d-block');
                serverError.classList.add('d-none');
            }
            field.classList.remove('is-invalid');
            field.removeAttribute('aria-invalid');
        };

        const formatEatDateTimeLocal = (rawValue) => {
            if (!rawValue) {
                return '';
            }
            const trimmed = rawValue.trim();
            if (!trimmed) {
                return '';
            }
            if (/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2})?$/.test(trimmed)) {
                return trimmed.replace(' ', 'T').slice(0, 16);
            }
            const parsedMs = Date.parse(trimmed);
            if (Number.isNaN(parsedMs)) {
                return '';
            }
            const eatDate = new Date(parsedMs + 3 * 60 * 60 * 1000);
            const pad = (n) => String(n).padStart(2, '0');
            return `${eatDate.getUTCFullYear()}-${pad(eatDate.getUTCMonth() + 1)}-${pad(eatDate.getUTCDate())}T${pad(eatDate.getUTCHours())}:${pad(eatDate.getUTCMinutes())}`;
        };

        [startsAtInput, endsAtInput].forEach((dtInput) => {
            if (!dtInput || dtInput.value) {
                return;
            }
            const rawInitial = dtInput.getAttribute('data-initial-datetime') || '';
            const normalized = formatEatDateTimeLocal(rawInitial);
            if (normalized) {
                dtInput.value = normalized;
            }
        });

        const parseEatDateTime = (rawValue) => {
            if (!rawValue) {
                return NaN;
            }
            const trimmed = rawValue.trim();
            if (!trimmed) {
                return NaN;
            }
            const normalized = trimmed.length === 16 ? `${trimmed}:00+03:00` : `${trimmed}+03:00`;
            return Date.parse(normalized);
        };

        const bindCounter = (field, maxLen) => {
            if (!field) {
                return;
            }
            const counter = document.getElementById(`${field.id}_counter`);
            const update = () => {
                if (counter) {
                    counter.textContent = `${field.value.length} / ${maxLen}`;
                }
            };
            update();
            field.addEventListener('input', update);
        };

        bindCounter(titleInput, 150);
        bindCounter(locationInput, 150);
        bindCounter(descriptionInput, 5000);

        const validateTitle = () => {
            if (!titleInput) {
                return true;
            }
            const val = titleInput.value.trim();
            if (!val) {
                setFieldError(titleInput, 'Please enter an event title.');
                return false;
            }
            if (titleInput.value.length > 150) {
                setFieldError(titleInput, 'Event title must not exceed 150 characters.');
                return false;
            }
            clearClientError(titleInput);
            return true;
        };

        const validateLocation = () => {
            if (!locationInput) {
                return true;
            }
            const val = locationInput.value.trim();
            if (!val) {
                setFieldError(locationInput, 'Please enter an event location.');
                return false;
            }
            if (locationInput.value.length > 150) {
                setFieldError(locationInput, 'Event location must not exceed 150 characters.');
                return false;
            }
            clearClientError(locationInput);
            return true;
        };

        const validateDescription = () => {
            if (!descriptionInput) {
                return true;
            }
            const val = descriptionInput.value.trim();
            if (!val) {
                setFieldError(descriptionInput, 'Please enter an event description.');
                return false;
            }
            if (descriptionInput.value.length > 5000) {
                setFieldError(descriptionInput, 'Event description must not exceed 5,000 characters.');
                return false;
            }
            clearClientError(descriptionInput);
            return true;
        };

        const validateSchedule = () => {
            let valid = true;
            const startMs = startsAtInput ? parseEatDateTime(startsAtInput.value) : NaN;
            const endMs = endsAtInput ? parseEatDateTime(endsAtInput.value) : NaN;

            if (startsAtInput) {
                if (!startsAtInput.value.trim() || Number.isNaN(startMs)) {
                    setFieldError(startsAtInput, 'Please select a valid start date and time (East Africa Time).');
                    valid = false;
                } else if (!isEdit && startMs <= Date.now()) {
                    setFieldError(startsAtInput, 'Start date and time must be in the future (East Africa Time).');
                    valid = false;
                } else {
                    clearClientError(startsAtInput);
                }
            }

            if (endsAtInput) {
                if (!endsAtInput.value.trim() || Number.isNaN(endMs)) {
                    setFieldError(endsAtInput, 'Please select a valid end date and time (East Africa Time).');
                    valid = false;
                } else if (!Number.isNaN(startMs) && endMs <= startMs) {
                    setFieldError(endsAtInput, 'End date and time must be after the start date and time.');
                    valid = false;
                } else {
                    clearClientError(endsAtInput);
                }
            }

            return valid;
        };

        const validateVisibility = () => {
            if (!visibilitySelect) {
                return true;
            }
            const val = visibilitySelect.value.trim();
            if (!val) {
                setFieldError(visibilitySelect, 'Please select an event visibility.');
                return false;
            }
            clearClientError(visibilitySelect);
            return true;
        };

        if (titleInput) {
            titleInput.addEventListener('input', () => clearFieldError(titleInput));
        }
        if (locationInput) {
            locationInput.addEventListener('input', () => clearFieldError(locationInput));
        }
        if (descriptionInput) {
            descriptionInput.addEventListener('input', () => clearFieldError(descriptionInput));
        }
        if (startsAtInput) {
            startsAtInput.addEventListener('input', () => clearFieldError(startsAtInput));
            startsAtInput.addEventListener('change', () => {
                clearFieldError(startsAtInput);
                validateSchedule();
            });
        }
        if (endsAtInput) {
            endsAtInput.addEventListener('input', () => clearFieldError(endsAtInput));
            endsAtInput.addEventListener('change', () => {
                clearFieldError(endsAtInput);
                validateSchedule();
            });
        }
        if (visibilitySelect) {
            visibilitySelect.addEventListener('change', () => {
                clearFieldError(visibilitySelect);
                validateVisibility();
            });
        }
        if (programSelect) {
            programSelect.addEventListener('change', () => clearFieldError(programSelect));
        }

        form.addEventListener('submit', (event) => {
            if (isSubmitting) {
                event.preventDefault();
                return;
            }

            const checks = [
                { ok: validateTitle(), field: titleInput },
                { ok: validateLocation(), field: locationInput },
                { ok: validateDescription(), field: descriptionInput },
                { ok: validateSchedule(), field: startsAtInput && startsAtInput.classList.contains('is-invalid') ? startsAtInput : endsAtInput },
                { ok: validateVisibility(), field: visibilitySelect }
            ];

            const firstFailed = checks.find((item) => !item.ok);
            if (firstFailed) {
                event.preventDefault();
                if (firstFailed.field) {
                    firstFailed.field.focus();
                }
                return;
            }

            isSubmitting = true;
            if (submitBtn) {
                submitBtn.disabled = true;
            }
        });
    },

    /**
     * Filter club event management cards by title, status, and optional category,
     * and handle FR-21 event cancellation modal with CSRF POST and duplicate-submission guard.
     */
    initManageEvents() {
        const searchInput = document.querySelector('[data-manage-events-search]');
        const statusSelect = document.querySelector('[data-manage-events-status]');
        const categorySelect = document.querySelector('[data-manage-events-category]');
        const clearButtons = document.querySelectorAll('[data-manage-events-clear]');
        const items = Array.from(document.querySelectorAll('[data-manage-event-item]'));
        const noResults = document.getElementById('manageEventsNoResults');

        if ((searchInput || statusSelect || categorySelect) && items.length) {
            const filterEvents = () => {
                const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
                const status = statusSelect ? statusSelect.value.toLowerCase() : 'all';
                const category = categorySelect ? categorySelect.value.toLowerCase() : 'all';
                let visibleCount = 0;

                items.forEach((item) => {
                    const title = (item.getAttribute('data-event-title') || '').toLowerCase();
                    const itemStatus = (item.getAttribute('data-event-status') || '').toLowerCase();
                    const itemCategory = (item.getAttribute('data-event-category') || '').toLowerCase();

                    const matchesQuery = !query || title.includes(query);
                    const matchesStatus = status === 'all' || itemStatus === status;
                    const matchesCategory = category === 'all' || itemCategory === category;
                    const visible = matchesQuery && matchesStatus && matchesCategory;

                    item.classList.toggle('d-none', !visible);
                    if (visible) {
                        visibleCount += 1;
                    }
                });

                if (noResults) {
                    noResults.classList.toggle('d-none', !(items.length > 0 && visibleCount === 0));
                }
            };

            if (searchInput) {
                searchInput.addEventListener('input', filterEvents);
            }
            if (statusSelect) {
                statusSelect.addEventListener('change', filterEvents);
            }
            if (categorySelect) {
                categorySelect.addEventListener('change', filterEvents);
            }

            clearButtons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    if (searchInput) {
                        searchInput.value = '';
                    }
                    if (statusSelect) {
                        statusSelect.value = 'all';
                    }
                    if (categorySelect) {
                        categorySelect.value = 'all';
                    }
                    filterEvents();
                    if (searchInput) {
                        searchInput.focus();
                    }
                });
            });
        }

        const cancelModal = document.getElementById('cancelEventModal');
        const cancelForm = document.getElementById('cancelEventForm');
        const cancelTitleEl = document.getElementById('cancelEventTitle');
        const cancelSubmitBtn = document.getElementById('cancelEventSubmit');
        const cancelButtons = document.querySelectorAll('[data-cancel-event-btn]');
        const defaultCancelTitle = 'this event';
        let isCancelling = false;

        const resetCancelModal = () => {
            isCancelling = false;
            if (cancelForm) {
                cancelForm.setAttribute('action', '');
            }
            if (cancelSubmitBtn) {
                cancelSubmitBtn.disabled = true;
            }
            if (cancelTitleEl) {
                cancelTitleEl.textContent = defaultCancelTitle;
            }
        };

        if (cancelModal && cancelForm && cancelSubmitBtn) {
            resetCancelModal();

            cancelButtons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    const url = btn.getAttribute('data-cancel-url') || '';
                    const title = (btn.getAttribute('data-event-title') || '').trim() || defaultCancelTitle;

                    if (this.isValidSameOriginUrl(url)) {
                        isCancelling = false;
                        cancelForm.setAttribute('action', url.trim());
                        cancelSubmitBtn.disabled = false;
                        if (cancelTitleEl) {
                            cancelTitleEl.textContent = title;
                        }
                    } else {
                        resetCancelModal();
                    }
                });
            });

            cancelForm.addEventListener('submit', (event) => {
                const actionUrl = cancelForm.getAttribute('action') || '';
                if (isCancelling || cancelSubmitBtn.disabled || !this.isValidSameOriginUrl(actionUrl)) {
                    event.preventDefault();
                    return;
                }
                isCancelling = true;
                cancelSubmitBtn.disabled = true;
            });

            cancelModal.addEventListener('hidden.bs.modal', resetCancelModal);
        }
    },

    /**
     * Filter current members and membership history rows by student name, ID, and status.
     */
    initClubMembersFilter() {
        const searchInput = document.querySelector('[data-members-search]');
        const statusSelect = document.querySelector('[data-members-status]');
        const clearButtons = document.querySelectorAll('[data-members-clear]');
        const items = Array.from(document.querySelectorAll('[data-member-item]'));
        const noResults = document.getElementById('membersNoResults');
        const resultCountEl = document.getElementById('membersResultCount');

        if (!searchInput && !statusSelect) {
            return;
        }

        const filterMembers = () => {
            const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
            const status = statusSelect ? statusSelect.value.toLowerCase() : 'all';
            let visibleCount = 0;

            items.forEach((item) => {
                const name = (item.getAttribute('data-student-name') || '').toLowerCase();
                const uid = (item.getAttribute('data-university-id') || '').toLowerCase();
                const itemStatus = (item.getAttribute('data-status') || '').toLowerCase();

                const matchesQuery = !query || name.includes(query) || uid.includes(query);
                const matchesStatus = status === 'all' || itemStatus === status;
                const visible = matchesQuery && matchesStatus;

                item.classList.toggle('d-none', !visible);
                if (visible) {
                    visibleCount += 1;
                }
            });

            if (resultCountEl) {
                const total = items.length;
                const noun = total === 1 ? 'record' : 'records';
                resultCountEl.textContent = visibleCount === total
                    ? `Showing ${total} ${noun}`
                    : `Showing ${visibleCount} of ${total} ${noun}`;
            }

            if (noResults) {
                noResults.classList.toggle('d-none', !(items.length > 0 && visibleCount === 0));
            }
        };

        filterMembers();

        if (searchInput) {
            searchInput.addEventListener('input', filterMembers);
        }
        if (statusSelect) {
            statusSelect.addEventListener('change', filterMembers);
        }

        clearButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                if (searchInput) {
                    searchInput.value = '';
                }
                if (statusSelect) {
                    statusSelect.value = 'all';
                }
                filterMembers();
                if (searchInput) {
                    searchInput.focus();
                }
            });
        });
    },

    /**
     * Application review queue filtering, detail modal population, and rejection reason validation.
     */
    initApplicationReview() {
        const searchInput = document.querySelector('[data-review-search]');
        const statusSelect = document.querySelector('[data-review-status]');
        const clubSelect = document.querySelector('[data-review-club]');
        const clearButtons = document.querySelectorAll('[data-review-clear]');
        const items = Array.from(document.querySelectorAll('[data-review-item]'));
        const noResults = document.getElementById('reviewNoResults');
        const detailModal = document.getElementById('applicationDetailModal');

        if (searchInput || statusSelect || clubSelect) {
            const filterItems = () => {
                const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
                const status = statusSelect ? statusSelect.value.toLowerCase() : 'all';
                const club = clubSelect ? clubSelect.value.toLowerCase() : 'all';
                let visibleCount = 0;

                items.forEach((item) => {
                    const name = (item.getAttribute('data-student-name') || '').toLowerCase();
                    const uid = (item.getAttribute('data-university-id') || '').toLowerCase();
                    const itemStatus = (item.getAttribute('data-status') || '').toLowerCase();
                    const itemClub = (item.getAttribute('data-club-name') || '').toLowerCase();

                    const matchesQuery = !query || name.includes(query) || uid.includes(query);
                    const matchesStatus = status === 'all' || itemStatus === status;
                    const matchesClub = club === 'all' || itemClub === club;
                    const visible = matchesQuery && matchesStatus && matchesClub;

                    item.classList.toggle('d-none', !visible);
                    if (visible) {
                        visibleCount += 1;
                    }
                });

                if (noResults) {
                    noResults.classList.toggle('d-none', !(items.length > 0 && visibleCount === 0));
                }
            };

            if (searchInput) {
                searchInput.addEventListener('input', filterItems);
            }
            if (statusSelect) {
                statusSelect.addEventListener('change', filterItems);
            }
            if (clubSelect) {
                clubSelect.addEventListener('change', filterItems);
            }
            clearButtons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    if (searchInput) {
                        searchInput.value = '';
                    }
                    if (statusSelect) {
                        statusSelect.value = 'all';
                    }
                    if (clubSelect) {
                        clubSelect.value = 'all';
                    }
                    filterItems();
                    if (searchInput) {
                        searchInput.focus();
                    }
                });
            });
        }

        if (!detailModal) {
            return;
        }

        const setText = (id, value, fallback = 'Not provided') => {
            const el = document.getElementById(id);
            if (el) {
                el.textContent = value || fallback;
            }
        };

        const rejectToggleBtn = document.getElementById('modalRejectToggleBtn');
        const rejectForm = document.getElementById('modalRejectForm');
        const rejectReasonInput = document.getElementById('id_rejection_reason');
        const rejectReasonError = document.getElementById('id_rejection_reason_error');
        const approveForm = document.getElementById('modalApproveForm');
        const actionNotice = document.getElementById('modalActionNotice');
        const actionGroup = document.getElementById('modalReviewActions');
        const statusBadge = document.getElementById('modalAppStatusBadge');

        if (rejectReasonInput) {
            rejectReasonInput.addEventListener('invalid', () => {
                rejectReasonInput.classList.add('is-invalid');
                rejectReasonInput.setAttribute('aria-invalid', 'true');
                if (rejectReasonError) {
                    rejectReasonError.textContent = 'Please provide a rejection reason before submitting.';
                    rejectReasonError.classList.remove('d-none');
                    rejectReasonError.classList.add('d-block');
                }
            });

            rejectReasonInput.addEventListener('input', () => {
                if (rejectReasonInput.validity.valid) {
                    rejectReasonInput.classList.remove('is-invalid');
                    rejectReasonInput.removeAttribute('aria-invalid');
                    if (rejectReasonError) {
                        rejectReasonError.classList.remove('d-block');
                        rejectReasonError.classList.add('d-none');
                    }
                }
            });
        }

        if (rejectToggleBtn && rejectForm) {
            rejectToggleBtn.addEventListener('click', () => {
                const isHidden = rejectForm.classList.contains('d-none');
                rejectForm.classList.toggle('d-none', !isHidden);
                rejectToggleBtn.setAttribute('aria-expanded', String(isHidden));
                if (isHidden && rejectReasonInput) {
                    rejectReasonInput.focus();
                }
            });
        }

        detailModal.addEventListener('show.bs.modal', (event) => {
            const trigger = event.relatedTarget;
            if (!trigger) {
                return;
            }

            const statusLabel = trigger.getAttribute('data-app-status') || 'Pending';
            const statusKey = (trigger.getAttribute('data-app-status-key') || statusLabel).toLowerCase();
            const approveUrl = trigger.getAttribute('data-approve-url') || '';
            const rejectUrl = trigger.getAttribute('data-reject-url') || '';

            setText('modalStudentName', trigger.getAttribute('data-student-name'), 'Student');
            setText('modalUniversityId', trigger.getAttribute('data-university-id'));
            setText('modalDepartmentYear', trigger.getAttribute('data-department-year'));
            setText('modalClubName', trigger.getAttribute('data-club-name'));
            setText('modalSubmittedAt', trigger.getAttribute('data-submitted-at'), 'Not available');
            setText('modalMotivation', trigger.getAttribute('data-motivation'), 'No motivation provided.');

            if (statusBadge) {
                statusBadge.textContent = statusLabel;
                statusBadge.className = 'app-status-badge';
                if (statusKey === 'approved') {
                    statusBadge.classList.add('app-status-success');
                } else if (statusKey === 'rejected') {
                    statusBadge.classList.add('app-status-danger');
                } else {
                    statusBadge.classList.add('app-status-warning');
                }
            }

            if (rejectForm && rejectToggleBtn) {
                rejectForm.classList.add('d-none');
                rejectToggleBtn.setAttribute('aria-expanded', 'false');
            }
            if (rejectReasonInput) {
                rejectReasonInput.value = '';
                rejectReasonInput.classList.remove('is-invalid');
                rejectReasonInput.removeAttribute('aria-invalid');
            }
            if (rejectReasonError) {
                rejectReasonError.classList.remove('d-block');
                rejectReasonError.classList.add('d-none');
            }

            const isPending = statusKey === 'pending';
            if (actionGroup) {
                actionGroup.classList.toggle('d-none', !isPending);
            }

            if (approveForm) {
                const canApprove = isPending && approveUrl;
                approveForm.setAttribute('action', approveUrl || '#');
                const btn = approveForm.querySelector('button[type="submit"]');
                if (btn) {
                    btn.disabled = !canApprove;
                }
            }

            if (rejectForm) {
                const canReject = isPending && rejectUrl;
                rejectForm.setAttribute('action', rejectUrl || '#');
                const btn = rejectForm.querySelector('button[type="submit"]');
                if (btn) {
                    btn.disabled = !canReject;
                }
            }

            if (actionNotice) {
                const missingRoutes = isPending && (!approveUrl || !rejectUrl);
                actionNotice.classList.toggle('d-none', !missingRoutes);
            }
        });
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
     * Format plain-text club aims and activities lines (# prefix -> group headings,
     * ordinary non-empty lines -> list items) safely using DOM text nodes.
     */
    initClubPlainTextLists(root = document) {
        const sources = root.querySelectorAll('[data-club-plain-list]');
        if (!sources.length) {
            return;
        }

        sources.forEach((sourceEl) => {
            const rawText = sourceEl.textContent || '';
            const lines = rawText.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
            if (!lines.length) {
                return;
            }

            const container = document.createElement('div');
            container.className = 'club-formatted-list';
            if (sourceEl.classList.contains('text-muted')) {
                container.classList.add('text-muted');
            } else if (sourceEl.classList.contains('text-ink')) {
                container.classList.add('text-ink');
            }

            let currentList = null;

            lines.forEach((line) => {
                if (line.startsWith('#')) {
                    const headingText = line.replace(/^#+\s*/, '').trim();
                    if (!headingText) {
                        return;
                    }
                    const heading = document.createElement('h3');
                    heading.className = 'club-plain-group-heading';
                    heading.textContent = headingText;
                    container.appendChild(heading);
                    currentList = null;
                    return;
                }

                if (!currentList) {
                    currentList = document.createElement('ul');
                    currentList.className = 'club-plain-items';
                    container.appendChild(currentList);
                }
                const item = document.createElement('li');
                item.textContent = line;
                currentList.appendChild(item);
            });

            if (container.childNodes.length && sourceEl.parentNode) {
                sourceEl.parentNode.replaceChild(container, sourceEl);
            }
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
