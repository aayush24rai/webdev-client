// FILE: app/(kambaz)/courses/client.ts
// PURPOSE: Every HTTP call about courses, enrollments, modules, assignments, quizzes and quiz attempts.
// WHO CALLS IT: dashboard, enroll page, CourseShell, modules, assignments, people and quiz screens.
// DATA FLOW: React screen -> THIS FILE -> Express route -> DAO -> model -> MongoDB
// Each function returns response.data, i.e. the JSON the server sent back.
import axios from "axios";
import type { Answers, Quiz } from "./[cid]/quizzes/quizHelpers";

// Calls that depend on who is signed in use axiosWithCredentials so the session cookie is sent.
// Every create / update / delete uses it, because the server only lets FACULTY change content.
const axiosWithCredentials = axios.create({ withCredentials: true });
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const USERS_API = `${HTTP_SERVER}/api/users`;
const MODULES_API = `${HTTP_SERVER}/api/modules`;
const ASSIGNMENTS_API = `${HTTP_SERVER}/api/assignments`;

// ---------- courses ----------
export const fetchAllCourses = async () => {
  const { data } = await axios.get(COURSES_API);
  return data;
};
export const findCourseById = async (courseId: string) => {
  const { data } = await axios.get(`${COURSES_API}/${courseId}`);
  return data;
};
// Courses the signed-in user is enrolled in ("current" = the session user on the server).
export const findMyCourses = async () => {
  const { data } = await axiosWithCredentials.get(`${USERS_API}/current/courses`);
  return data;
};
// Creates a course and (on the server) enrolls the signed-in creator in it.
export const createCourse = async (course: unknown) => {
  const { data } = await axiosWithCredentials.post(`${USERS_API}/current/courses`, course);
  return data;
};
export const deleteCourse = async (courseId: string) => {
  const { data } = await axiosWithCredentials.delete(`${COURSES_API}/${courseId}`);
  return data;
};
export const updateCourse = async (course: { _id: string }) => {
  const { data } = await axiosWithCredentials.put(`${COURSES_API}/${course._id}`, course);
  return data;
};

// ---------- enrollments ----------
// People enrolled in one course (the course People page).
export const findUsersForCourse = async (courseId: string) => {
  const { data } = await axios.get(`${COURSES_API}/${courseId}/users`);
  return data;
};
export const enrollIntoCourse = async (userId: string, courseId: string) => {
  const { data } = await axiosWithCredentials.post(`${USERS_API}/${userId}/courses/${courseId}`);
  return data;
};
export const unenrollFromCourse = async (userId: string, courseId: string) => {
  const { data } = await axiosWithCredentials.delete(`${USERS_API}/${userId}/courses/${courseId}`);
  return data;
};

// ---------- modules ----------
export const findModulesForCourse = async (courseId: string) => {
  const { data } = await axios.get(`${COURSES_API}/${courseId}/modules`);
  return data;
};
export const createModuleForCourse = async (courseId: string, module: unknown) => {
  const { data } = await axiosWithCredentials.post(`${COURSES_API}/${courseId}/modules`, module);
  return data;
};
export const deleteModule = async (moduleId: string) => {
  const { data } = await axiosWithCredentials.delete(`${MODULES_API}/${moduleId}`);
  return data;
};
export const updateModule = async (module: { _id: string }) => {
  const { data } = await axiosWithCredentials.put(`${MODULES_API}/${module._id}`, module);
  return data;
};

// ---------- assignments ----------
export const findAssignmentsForCourse = async (courseId: string) => {
  const { data } = await axios.get(`${COURSES_API}/${courseId}/assignments`);
  return data;
};
export const findAssignmentById = async (assignmentId: string) => {
  const { data } = await axios.get(`${ASSIGNMENTS_API}/${assignmentId}`);
  return data;
};
export const createAssignmentForCourse = async (courseId: string, assignment: unknown) => {
  const { data } = await axiosWithCredentials.post(`${COURSES_API}/${courseId}/assignments`, assignment);
  return data;
};
export const updateAssignment = async (assignment: { _id: string }) => {
  const { data } = await axiosWithCredentials.put(`${ASSIGNMENTS_API}/${assignment._id}`, assignment);
  return data;
};
export const deleteAssignment = async (assignmentId: string) => {
  const { data } = await axiosWithCredentials.delete(`${ASSIGNMENTS_API}/${assignmentId}`);
  return data;
};

// ---------- quizzes ----------
// Every quiz call sends the session cookie: the server answers differently for faculty
// (everything) and students (published quizzes only, without the answer key).
const QUIZZES_API = `${HTTP_SERVER}/api/quizzes`;

// Quiz List page -> GET /api/courses/:cid/quizzes
export const findQuizzesForCourse = async (courseId: string) => {
  const { data } = await axiosWithCredentials.get(`${COURSES_API}/${courseId}/quizzes`);
  return data;
};
// "+ Quiz" -> POST /api/courses/:cid/quizzes with no fields, so the server uses its defaults.
export const createQuizForCourse = async (courseId: string) => {
  const { data } = await axiosWithCredentials.post(`${COURSES_API}/${courseId}/quizzes`, {});
  return data;
};
// One quiz -> GET /api/quizzes/:qid. Students get it without the answer key.
export const findQuizById = async (quizId: string) => {
  const { data } = await axiosWithCredentials.get(`${QUIZZES_API}/${quizId}`);
  return data;
};
// Saves every field of the quiz, questions included. Returns the saved quiz.
export const updateQuiz = async (quiz: Quiz) => {
  const { data } = await axiosWithCredentials.put(`${QUIZZES_API}/${quiz._id}`, quiz);
  return data;
};
// Deletes a quiz (and, on the server, its attempts) -> DELETE /api/quizzes/:qid.
export const deleteQuiz = async (quizId: string) => {
  const { data } = await axiosWithCredentials.delete(`${QUIZZES_API}/${quizId}`);
  return data;
};
// Flips published <-> unpublished on the server. Returns the updated quiz.
export const togglePublishQuiz = async (quizId: string) => {
  const { data } = await axiosWithCredentials.put(`${QUIZZES_API}/${quizId}/publish`);
  return data;
};

// ---------- quiz attempts ----------
// Student submits answers. Returns the saved, graded attempt (or throws 400 when no attempts are left).
export const submitQuizAttempt = async (quizId: string, answers: Answers) => {
  const { data } = await axiosWithCredentials.post(`${QUIZZES_API}/${quizId}/attempts`, { answers });
  return data;
};
// Returns { attempt, attemptsLeft } for the signed-in user; attempt is null if never taken.
export const findLatestAttempt = async (quizId: string) => {
  const { data } = await axiosWithCredentials.get(`${QUIZZES_API}/${quizId}/attempts/latest`);
  return data;
};
// Faculty preview: returns { score, results } and saves nothing.
export const previewQuiz = async (quizId: string, answers: Answers) => {
  const { data } = await axiosWithCredentials.post(`${QUIZZES_API}/${quizId}/preview`, { answers });
  return data;
};
