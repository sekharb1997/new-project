import { Component } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { StudentService } from "@student-core";
import { Exam, Student, StudentMark } from "models";
import { NgxSpinnerService } from "ngx-spinner";
import { ToastrService } from "ngx-toastr";
import { RoleService } from "projects/common/src/lib";

@Component({
    templateUrl: "./marks.component.html",
    styleUrls: ["marks.component.scss"],
})
export class StudentMarksComponent {
    title: string = "Student Marks";
    studentProfileId: number;
    classroomId: number;
    academicYear: any;
    classrooms: any = [];
    studentMarks: StudentMark = null;
    private student: Student;
    examinations: Exam[] = [];
    examId: number;
    scholasticWithoutSkill: any[];
    scholasticWithSkill: any[];
    coScholastic: any[];
    discipline: any[];
    testWithoutSkill: any[];
    testWithSkill: any[] = [];
    testList: any[] = [];
    filtered = false;

    constructor(
        private activatedRoute: ActivatedRoute,
        private spinner: NgxSpinnerService,
        private studentService: StudentService,
        private roleService: RoleService,
        private toastr: ToastrService
    ) { }

    ngOnInit() {
        this.student = this.activatedRoute.snapshot.parent.data.studentData;
        this.getClassrooms();
    }

    printProgressReport = () => {
        const payload = {
            classroomId: this.classroomId,
            studentProfileId: this.student.studentProfileId,
            examId: this.examId
        };
        this.spinner.show();
        this.studentService.printProgressReport(payload).subscribe(res => {
            window.open(res.URL, "_blank");
            this.spinner.hide();
        }, (error) => {
            if(error.status === 406) {
                this.toastr.error(error['error'].message, 'Error');
            }
            this.spinner.hide();
        })
    }

    getStudentMarks() {
        this.filtered = true;
        this.testList = [];
        this.testWithSkill = [];
        this.testWithoutSkill = [];
        this.scholasticWithoutSkill = [];
        this.scholasticWithSkill = [];
        this.coScholastic = [];
        this.discipline = [];
        this.spinner.show();
        const params = {
            studentProfileId: this.student.studentProfileId,
            examId: this.examId
        }
        this.studentService.getStudentMarksByProfileId(params).subscribe(res => {
            if (res) {
                this.studentMarks = res;
                this.handleMarks();
            } else {
                this.studentMarks = null;
            }
            this.spinner.hide();
        }, error => {
            this.studentMarks = null;
            this.spinner.hide();
        });
    }

    private handleMarks() {
        if (this.studentMarks?.scholasticMarksList?.length) {
            this.handleScholasticMarks();
        } else if (this.studentMarks?.testList?.length) {
            this.handleTestMarks();
        }
        if (this.studentMarks?.coScolasticMarksList?.length) {
            this.marksHandler('coScolasticMarksList', 'coScholastic');
        }
        if (this.studentMarks?.disciplineMarksList?.length) {
            this.marksHandler('disciplineMarksList', 'discipline');
        }
    }

    private handleTestMarks() {
        if (this.studentMarks?.testList?.length && this.studentMarks?.testList[0] && this.studentMarks?.testList[0].subjectMarksList?.length && this.studentMarks?.testList[0].subjectMarksList[0] && this.studentMarks?.testList[0].subjectMarksList[0].categorySkillList?.length) {
            const testWithSkill = [];
            let testCount = 0;
            this.studentMarks?.testList.forEach((test) => {
                this.testList.push({
                    testId: test.testId,
                    testName: test.testName
                });
                testCount += 1;
                test.subjectMarksList.forEach(subject => {
                    let indexOfSubject = this.findIndexOfSubject(testWithSkill, subject.subjectId);
                    if (indexOfSubject === -1) {
                        testWithSkill.push({
                            subjectId: subject.subjectId,
                            subjectName: subject.subjectName,
                            subjectRowSpan: 0,
                            categorySkillList: []
                        });
                        indexOfSubject = this.findIndexOfSubject(testWithSkill, subject.subjectId);
                    }
                    if (subject.categorySkillList?.length) {
                        subject.categorySkillList.forEach((category) => {
                            let indexOfCategory = this.findIndexOfCategory(testWithSkill[indexOfSubject !== -1 ? indexOfSubject : 0].categorySkillList, category.categoryId);
                            if (indexOfCategory === -1) {
                                testWithSkill[indexOfSubject !== -1 ? indexOfSubject : 0].categorySkillList.push({
                                    categoryId: category.categoryId,
                                    categoryName: category.categoryName,
                                    categoryRowSpan: 0,
                                    subCategorySkillList: []
                                });
                                indexOfCategory = this.findIndexOfCategory(testWithSkill[indexOfSubject !== -1 ? indexOfSubject : 0].categorySkillList, category.categoryId);
                            }
                            category.subCategorySkillList.forEach((subCategory) => {
                                let indexOfSubCategory = this.findIndexOfSubCategory(testWithSkill[indexOfSubject !== -1 ? indexOfSubject : 0].categorySkillList[indexOfCategory !== -1 ? indexOfCategory : 0].subCategorySkillList, subCategory.subCategoryId);
                                if (indexOfSubCategory === -1) {
                                    testWithSkill[indexOfSubject !== -1 ? indexOfSubject : 0].categorySkillList[indexOfCategory !== -1 ? indexOfCategory : 0].subCategorySkillList.push({
                                        subCategoryId: subCategory.subCategoryId,
                                        subCategoryName: subCategory.subCategoryName,
                                        subCategoryRowSpan: 0,
                                        skillList: []
                                    });
                                    indexOfSubCategory = this.findIndexOfSubCategory(testWithSkill[indexOfSubject !== -1 ? indexOfSubject : 0].categorySkillList[indexOfCategory !== -1 ? indexOfCategory : 0].subCategorySkillList, subCategory.subCategoryId);
                                }
                                subCategory.skillList.forEach((skill) => {
                                    const indexOfSkill = this.findIndexOfSkill(testWithSkill[indexOfSubject !== -1 ? indexOfSubject : 0].categorySkillList[indexOfCategory !== -1 ? indexOfCategory : 0].subCategorySkillList[indexOfSubCategory !== -1 ? indexOfSubCategory : 0].skillList, skill.skillId);
                                    if (indexOfSkill === -1) {
                                        testWithSkill[indexOfSubject !== -1 ? indexOfSubject : 0].categorySkillList[indexOfCategory !== -1 ? indexOfCategory : 0].subCategorySkillList[indexOfSubCategory !== -1 ? indexOfSubCategory : 0].skillList.push({
                                            skillId: skill.skillId,
                                            skillName: skill.skillName
                                        });
                                        const length = testWithSkill[indexOfSubject !== -1 ? indexOfSubject : 0].categorySkillList[indexOfCategory !== -1 ? indexOfCategory : 0].subCategorySkillList[indexOfSubCategory !== -1 ? indexOfSubCategory : 0].skillList.length;
                                        testWithSkill[indexOfSubject !== -1 ? indexOfSubject : 0].categorySkillList[indexOfCategory !== -1 ? indexOfCategory : 0].subCategorySkillList[indexOfSubCategory !== -1 ? indexOfSubCategory : 0].skillList[length - 1][`test${test.testId}`] = {
                                            testId: test.testId,
                                            testName: test.testName,
                                            grade: skill.grade
                                        }
                                        testWithSkill[indexOfSubject !== -1 ? indexOfSubject : 0].subjectRowSpan += 1;
                                        testWithSkill[indexOfSubject !== -1 ? indexOfSubject : 0].categorySkillList[indexOfCategory !== -1 ? indexOfCategory : 0].categoryRowSpan += 1;
                                        testWithSkill[indexOfSubject !== -1 ? indexOfSubject : 0].categorySkillList[indexOfCategory !== -1 ? indexOfCategory : 0].subCategorySkillList[indexOfSubCategory !== -1 ? indexOfSubCategory : 0].subCategoryRowSpan += 1;
                                    } else {
                                        testWithSkill[indexOfSubject !== -1 ? indexOfSubject : 0].categorySkillList[indexOfCategory !== -1 ? indexOfCategory : 0].subCategorySkillList[indexOfSubCategory !== -1 ? indexOfSubCategory : 0].skillList[indexOfSkill][`test${test.testId}`] = {
                                            testId: test.testId,
                                            testName: test.testName,
                                            grade: skill.grade
                                        }
                                    }
                                })
                            })
                        })
                    }
                })
            });
            testWithSkill.forEach(subject => {
                subject.categorySkillList.forEach((category) => {
                    category.subCategorySkillList.forEach((subCategory) => {
                        subCategory.skillList.forEach((skill) => {
                            this.testWithSkill.push({
                                subjectName: subject.subjectName,
                                categoryName: category.categoryName,
                                subCategoryName: subCategory.subCategoryName,
                                skillName: skill.skillName
                            });
                            this.testList.forEach(t => {
                                this.testWithSkill[this.testWithSkill.length - 1][`test${t.testId}`] = skill[`test${t.testId}`]?.grade;
                            })
                            if (subject.subjectRowSpan) {
                                this.testWithSkill[this.testWithSkill.length - 1].subjectRowSpan = subject.subjectRowSpan;
                                this.testWithSkill[this.testWithSkill.length - 1].subjectVisible = true;
                                delete subject.subjectRowSpan;
                            }
                            if (category.categoryRowSpan) {
                                this.testWithSkill[this.testWithSkill.length - 1].categoryRowSpan = category.categoryRowSpan;
                                this.testWithSkill[this.testWithSkill.length - 1].categoryVisible = true;
                                delete category.categoryRowSpan;
                            }
                            if (subCategory.subCategoryRowSpan) {
                                this.testWithSkill[this.testWithSkill.length - 1].subCategoryRowSpan = subCategory.subCategoryRowSpan;
                                this.testWithSkill[this.testWithSkill.length - 1].subCategoryVisible = true;
                                delete subCategory.subCategoryRowSpan;
                            }
                        })
                    })
                })
            });
        } else {
            this.testWithoutSkill = this.studentMarks?.testList;
        }
    }

    private handleScholasticMarks() {
        if (this.studentMarks?.scholasticMarksList?.length && this.studentMarks?.scholasticMarksList[0] && this.studentMarks?.scholasticMarksList[0].categorySkillList?.length) {
            const scholasticWithSkill = [];
            let testCount = 0;
            this.studentMarks?.scholasticMarksList.forEach((subject) => {
                let indexOfSubject = this.findIndexOfSubject(scholasticWithSkill, subject.subjectId);
                if (indexOfSubject === -1) {
                    scholasticWithSkill.push({
                        subjectId: subject.subjectId,
                        subjectName: subject.subjectName,
                        subjectRowSpan: 0,
                        categorySkillList: []
                    });
                    indexOfSubject = this.findIndexOfSubject(scholasticWithSkill, subject.subjectId);
                }
                if (subject.categorySkillList?.length) {
                    subject.categorySkillList.forEach((category) => {
                        let indexOfCategory = this.findIndexOfCategory(scholasticWithSkill[indexOfSubject !== -1 ? indexOfSubject : 0].categorySkillList, category.categoryId);
                        if (indexOfCategory === -1) {
                            scholasticWithSkill[indexOfSubject !== -1 ? indexOfSubject : 0].categorySkillList.push({
                                categoryId: category.categoryId,
                                categoryName: category.categoryName,
                                categoryRowSpan: 0,
                                subCategorySkillList: []
                            });
                            indexOfCategory = this.findIndexOfCategory(scholasticWithSkill[indexOfSubject !== -1 ? indexOfSubject : 0].categorySkillList, category.categoryId);
                        }
                        category.subCategorySkillList.forEach((subCategory) => {
                            let indexOfSubCategory = this.findIndexOfSubCategory(scholasticWithSkill[indexOfSubject !== -1 ? indexOfSubject : 0].categorySkillList[indexOfCategory !== -1 ? indexOfCategory : 0].subCategorySkillList, subCategory.subCategoryId);
                            if (indexOfSubCategory === -1) {
                                scholasticWithSkill[indexOfSubject !== -1 ? indexOfSubject : 0].categorySkillList[indexOfCategory !== -1 ? indexOfCategory : 0].subCategorySkillList.push({
                                    subCategoryId: subCategory.subCategoryId,
                                    subCategoryName: subCategory.subCategoryName,
                                    subCategoryRowSpan: 0,
                                    skillList: []
                                });
                                indexOfSubCategory = this.findIndexOfSubCategory(scholasticWithSkill[indexOfSubject !== -1 ? indexOfSubject : 0].categorySkillList[indexOfCategory !== -1 ? indexOfCategory : 0].subCategorySkillList, subCategory.subCategoryId);
                            }
                            subCategory.skillList.forEach((skill) => {
                                const indexOfSkill = this.findIndexOfSkill(scholasticWithSkill[indexOfSubject !== -1 ? indexOfSubject : 0].categorySkillList[indexOfCategory !== -1 ? indexOfCategory : 0].subCategorySkillList[indexOfSubCategory !== -1 ? indexOfSubCategory : 0].skillList, skill.skillId);
                                if (indexOfSkill === -1) {
                                    scholasticWithSkill[indexOfSubject !== -1 ? indexOfSubject : 0].categorySkillList[indexOfCategory !== -1 ? indexOfCategory : 0].subCategorySkillList[indexOfSubCategory !== -1 ? indexOfSubCategory : 0].skillList.push({
                                        skillId: skill.skillId,
                                        skillName: skill.skillName,
                                        grade: skill.grade
                                    });
                                    scholasticWithSkill[indexOfSubject !== -1 ? indexOfSubject : 0].subjectRowSpan += 1;
                                    scholasticWithSkill[indexOfSubject !== -1 ? indexOfSubject : 0].categorySkillList[indexOfCategory !== -1 ? indexOfCategory : 0].categoryRowSpan += 1;
                                    scholasticWithSkill[indexOfSubject !== -1 ? indexOfSubject : 0].categorySkillList[indexOfCategory !== -1 ? indexOfCategory : 0].subCategorySkillList[indexOfSubCategory !== -1 ? indexOfSubCategory : 0].subCategoryRowSpan += 1;
                                }
                            })
                        })
                    })
                }
            });
            scholasticWithSkill.forEach(subject => {
                subject.categorySkillList.forEach((category) => {
                    category.subCategorySkillList.forEach((subCategory) => {
                        subCategory.skillList.forEach((skill) => {
                            this.scholasticWithSkill.push({
                                subjectName: subject.subjectName,
                                categoryName: category.categoryName,
                                subCategoryName: subCategory.subCategoryName,
                                skillName: skill.skillName,
                                grade: skill.grade
                            });
                            this.testList.forEach(t => {
                                this.scholasticWithSkill[this.scholasticWithSkill.length - 1][`test${t.testId}`] = skill[`test${t.testId}`]?.grade;
                            })
                            if (subject.subjectRowSpan) {
                                this.scholasticWithSkill[this.scholasticWithSkill.length - 1].subjectRowSpan = subject.subjectRowSpan;
                                this.scholasticWithSkill[this.scholasticWithSkill.length - 1].subjectVisible = true;
                                delete subject.subjectRowSpan;
                            }
                            if (category.categoryRowSpan) {
                                this.scholasticWithSkill[this.scholasticWithSkill.length - 1].categoryRowSpan = category.categoryRowSpan;
                                this.scholasticWithSkill[this.scholasticWithSkill.length - 1].categoryVisible = true;
                                delete category.categoryRowSpan;
                            }
                            if (subCategory.subCategoryRowSpan) {
                                this.scholasticWithSkill[this.scholasticWithSkill.length - 1].subCategoryRowSpan = subCategory.subCategoryRowSpan;
                                this.scholasticWithSkill[this.scholasticWithSkill.length - 1].subCategoryVisible = true;
                                delete subCategory.subCategoryRowSpan;
                            }
                        })
                    })
                })
            });
        } else {
            this.scholasticWithoutSkill = this.studentMarks?.scholasticMarksList;
        }
    }

    private marksHandler = (marksList: string, target: string) => {
        const coScholasticWithSkill = [];
        this.studentMarks?.[marksList].forEach((category) => {
            let indexOfCategory = this.findIndexOfCategory(coScholasticWithSkill, category.categoryId);
            if (indexOfCategory === -1) {
                coScholasticWithSkill.push({
                    categoryId: category.categoryId,
                    categoryName: category.categoryName,
                    categoryRowSpan: 0,
                    subCategorySkillList: []
                });
                indexOfCategory = this.findIndexOfCategory(coScholasticWithSkill, category.categoryId);
            }
            category.subCategorySkillList.forEach((subCategory) => {
                let indexOfSubCategory = this.findIndexOfSubCategory(coScholasticWithSkill[indexOfCategory !== -1 ? indexOfCategory : 0].subCategorySkillList, subCategory.subCategoryId);
                if (indexOfSubCategory === -1) {
                    coScholasticWithSkill[indexOfCategory !== -1 ? indexOfCategory : 0].subCategorySkillList.push({
                        subCategoryId: subCategory.subCategoryId,
                        subCategoryName: subCategory.subCategoryName,
                        subCategoryRowSpan: 0,
                        skillList: []
                    });
                    indexOfSubCategory = this.findIndexOfSubCategory(coScholasticWithSkill[indexOfCategory !== -1 ? indexOfCategory : 0].subCategorySkillList, subCategory.subCategoryId);
                }
                subCategory.skillList.forEach((skill) => {
                    const indexOfSkill = this.findIndexOfSkill(coScholasticWithSkill[indexOfCategory !== -1 ? indexOfCategory : 0].subCategorySkillList[indexOfSubCategory !== -1 ? indexOfSubCategory : 0].skillList, skill.skillId);
                    if (indexOfSkill === -1) {
                        coScholasticWithSkill[indexOfCategory !== -1 ? indexOfCategory : 0].subCategorySkillList[indexOfSubCategory !== -1 ? indexOfSubCategory : 0].skillList.push({
                            skillId: skill.skillId,
                            skillName: skill.skillName,
                            grade: skill.grade
                        });
                        coScholasticWithSkill[indexOfCategory !== -1 ? indexOfCategory : 0].categoryRowSpan += 1;
                        coScholasticWithSkill[indexOfCategory !== -1 ? indexOfCategory : 0].subCategorySkillList[indexOfSubCategory !== -1 ? indexOfSubCategory : 0].subCategoryRowSpan += 1;
                    }
                })
            })
        });
        coScholasticWithSkill.forEach((category) => {
            category.subCategorySkillList.forEach((subCategory) => {
                subCategory.skillList.forEach((skill) => {
                    this[target].push({
                        categoryName: category.categoryName,
                        subCategoryName: subCategory.subCategoryName,
                        skillName: skill.skillName,
                        grade: skill.grade
                    });
                    this.testList.forEach(t => {
                        this[target][this[target].length - 1][`test${t.testId}`] = skill[`test${t.testId}`]?.grade;
                    })
                    if (category.categoryRowSpan) {
                        this[target][this[target].length - 1].categoryRowSpan = category.categoryRowSpan;
                        this[target][this[target].length - 1].categoryVisible = true;
                        delete category.categoryRowSpan;
                    }
                    if (subCategory.subCategoryRowSpan) {
                        this[target][this[target].length - 1].subCategoryRowSpan = subCategory.subCategoryRowSpan;
                        this[target][this[target].length - 1].subCategoryVisible = true;
                        delete subCategory.subCategoryRowSpan;
                    }
                })
            })
        });
    }

    private findIndexOfSubject(rowData: any[], subjectId: string | number) {
        return rowData.findIndex(row => row.subjectId === subjectId);
    }

    private findIndexOfCategory(rowData: any[], categoryId: string | number) {
        return rowData.findIndex(row => row.categoryId === categoryId);
    }

    private findIndexOfSubCategory(rowData: any[], subCategoryId: string | number) {
        return rowData.findIndex(row => row.subCategoryId === subCategoryId);
    }

    private findIndexOfSkill(rowData: any[], skillId: string | number) {
        return rowData.findIndex(row => row.skillId === skillId);
    }

    private getClassrooms() {
        this.spinner.show();
        this.studentService.getStudentClasses(this.student.studentProfileId).subscribe(res => {
            if (res.length) {
                this.classrooms = res;
                if (!this.classroomId) {
                    this.classroomId = this.classrooms[0].classroomId;
                    this.academicYear = this.classrooms[0].academicYear;
                    this.classroomChanged(this.classrooms[0]);
                }
            } else {
                this.classrooms = [];
            }
            this.spinner.hide();
        }, error => {
            this.classrooms = [];
            this.spinner.hide();
        });
    }

    private getExamination() {
        this.examId = null;
        this.examinations = [];
        if (!this.classroomId) {
            return;
        }
        this.spinner.show();
        const params = {
            classroomId: this.classroomId,
            academicYear: this.academicYear
        }
        this.studentService.getExaminationByClassroom(params).subscribe(
            (res: Exam[]) => {
                this.examinations = res;
                this.spinner.hide();
            },
            (error) => {
                this.examinations = [];
                this.spinner.hide();
            }
        );
    }

    classroomChanged(event?) {
        this.academicYear = event?.academicYear;
        this.getExamination();
    }

    securityRights(group: string) {
        return this.roleService.securityRights(group);
    }
}
