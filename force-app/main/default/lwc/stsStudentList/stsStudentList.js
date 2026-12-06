
import { LightningElement, wire } from 'lwc';

import getStudents from
    '@salesforce/apex/STSStudentController.getStudents';

import { refreshApex } from '@salesforce/apex';
import { deleteRecord } from 'lightning/uiRecordApi';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import LightningConfirm from 'lightning/confirm';

const ROW_ACTIONS = [
    { label: 'Edit', name: 'edit' },
    { label: 'Delete', name: 'delete' }
];

const COLUMNS = [
    {
        label: 'Student ID',
        fieldName: 'Name',
        type: 'text'
    },
    {
        label: 'First Name',
        fieldName: 'First_Name__c',
        type: 'text'
    },
    {
        label: 'Last Name',
        fieldName: 'Last_Name__c',
        type: 'text'
    },
    {
        label: 'Email',
        fieldName: 'Email__c',
        type: 'email'
    },
    {
        label: 'Phone',
        fieldName: 'Phone__c',
        type: 'phone'
    },
    {
        label: 'Admission Date',
        fieldName: 'Admission_Date__c',
        type: 'date'
    },
    {
        label: 'Status',
        fieldName: 'Student_Status__c',
        type: 'text'
    },
    {
        type: 'action',
        typeAttributes: {
            rowActions: ROW_ACTIONS
        }
    }
];

export default class StsStudentList extends LightningElement {

    columns = COLUMNS;

    students = [];
    error;

    isLoading = true;
    showForm = false;

    selectedStudentId;
    draftSearchKey = '';
    searchKey = '';

    wiredStudentsResult;

    @wire(getStudents, { searchKey: '$searchKey' })
    wiredStudents(result) {

        this.wiredStudentsResult = result;

        const { data, error } = result;

        if (data) {
            this.students = data;
            this.error = undefined;
            this.isLoading = false;
        } else if (error) {
            this.students = [];
            this.error = error;
            this.isLoading = false;

            console.error('Student loading error:', error);
        }
    }

    get hasStudents() {
        return this.students.length > 0;
    }

    get showNoRecords() {
        return !this.isLoading &&
            !this.error &&
            this.students.length === 0;
    }

    get formTitle() {
        return this.selectedStudentId
            ? 'Edit Student'
            : 'Register New Student';
    }

    handleInputChange(event) {
        this.draftSearchKey = event.target.value;
    }

    handleSearch() {
        this.isLoading = true;
        this.searchKey = this.draftSearchKey.trim();
    }

    handleNewStudent() {
        this.selectedStudentId = null;
        this.showForm = true;
    }

    handleRowAction(event) {

        const actionName = event.detail.action.name;
        const student = event.detail.row;

        if (actionName === 'edit') {
            this.selectedStudentId = student.Id;
            this.showForm = true;
        }

        if (actionName === 'delete') {
            this.deleteStudent(student.Id);
        }
    }

    async deleteStudent(studentId) {

        const confirmed = await LightningConfirm.open({
            label: 'Confirm Delete',
            message: 'Are you sure you want to delete this student?',
            theme: 'warning'
        });

        if (!confirmed) {
            return;
        }

        this.isLoading = true;

        try {
            await deleteRecord(studentId);

            this.showToast(
                'Success',
                'Student deleted successfully.',
                'success'
            );

            await refreshApex(this.wiredStudentsResult);

        } catch (error) {

            this.showToast(
                'Delete Failed',
                this.getErrorMessage(error),
                'error'
            );

            this.isLoading = false;
        }
    }

    async handleFormSuccess(event) {

        this.showForm = false;

        this.showToast(
            'Success',
            this.selectedStudentId
                ? 'Student updated successfully.'
                : 'Student registered successfully.',
            'success'
        );

        this.selectedStudentId = null;

        this.isLoading = true;

        await refreshApex(this.wiredStudentsResult);
    }

    handleFormError(event) {

        this.showToast(
            'Error',
            this.getErrorMessage(event.detail),
            'error'
        );
    }

    handleCancel() {
        this.showForm = false;
        this.selectedStudentId = null;
    }

    async handleRefresh() {

        this.isLoading = true;

        try {
            await refreshApex(this.wiredStudentsResult);
        } catch (error) {
            this.error = error;
            this.showToast(
                'Refresh Failed',
                this.getErrorMessage(error),
                'error'
            );
        } finally {
            this.isLoading = false;
        }
    }

    getErrorMessage(error) {

        if (error?.body?.output?.errors?.length) {
            return error.body.output.errors
                .map(item => item.message)
                .join(', ');
        }

        if (error?.body?.output?.fieldErrors) {
            return Object.values(error.body.output.fieldErrors)
                .flat()
                .map(item => item.message)
                .join(', ');
        }

        if (error?.body?.message) {
            return error.body.message;
        }

        return 'An unexpected error occurred.';
    }

    showToast(title, message, variant) {

        this.dispatchEvent(
            new ShowToastEvent({
                title,
                message,
                variant
            })
        );
    }
}
