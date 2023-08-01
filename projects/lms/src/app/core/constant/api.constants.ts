import {environment} from "../../../environments/environment";

const apiPath = environment.apiPath;

export const APIConstant = {
    basePath: apiPath,
    subjectByClassroom: `${apiPath}/academics/subjects/byClassroom`,
    subjectByTeacherMapped: `${apiPath}/academics/subjects/subjects-mapped-to-teacher`,
    subjectByStudentMapped: `${apiPath}/academics/subjects/byClassroom`,
    academic: `${apiPath}/academic`,
    lms: `${apiPath}/lms`,
    chapter: `${apiPath}/lms/chapters`,
    topics: `${apiPath}/lms/topics`,
    assignments: `${apiPath}/lms/assignments`,
    studentClasses: `${apiPath}/students/classes`,
    allAssignmentsStatusReportByTeacher: `${apiPath}/lms/assignments/status-report/by-teacher`,
    subjectWiseSatusReportByTeacher: `${apiPath}/lms/assignments/subject-wise-status-report/by-teacher`,
    subjectWiseMarksReportByTeacher: `${apiPath}/lms/assignments/subject-wise-marks-report/by-teacher`,
    assignmentGradeReportByTeacher: `${apiPath}/lms/assignments/grade-report/by-teacher`,
    subjectWiseAssigmentGradeReportByTeacher: `${apiPath}/lms/assignments/subject-wise-grade-report/by-teacher`,
    assigmentStatusReportByClass: `${apiPath}/lms/assignments/status-report/by-class`,
    subjectWiseAssigmentStatusReportByClass: `${apiPath}/lms/assignments/subject-wise-status-report/by-class`,
    subjectWiseAssigmentMarksReportByClass: `${apiPath}/lms/assignments/subject-wise-marks-report/by-class`,
    assigmentGradeReportByClass: `${apiPath}/lms/assignments/grade-report/by-class`,
    subjectWiseAssigmentGradeReportByClass: `${apiPath}/lms/assignments/subject-wise-grade-report/by-class`,
    teachersMappedToClassRoom: `${apiPath}/academics/subjects/teachers-mapped-to-classroom`,






};

export const PublicAPI = [];
