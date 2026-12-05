"use client";
// FILE: app/(kambaz)/courses/[cid]/people/table/page.tsx
// PURPOSE: Course People page: lists everyone enrolled in this course.
// DATA FLOW: this page -> courses/client.ts findUsersForCourse -> GET /api/courses/:cid/users
//            -> Enrollments DAO (populate "user") -> MongoDB -> PeopleTable
import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import PeopleTable from "../PeopleTable";
import * as client from "../../../client";
import type { User } from "../../../../account/client";

export default function PeopleTablePage() {
  const { cid } = useParams<{ cid: string }>();
  const [users, setUsers] = useState<User[]>([]);
  // useCallback keeps the same function between renders so useEffect doesn't loop.
  const fetchUsers = useCallback(async () => {
    setUsers(await client.findUsersForCourse(cid));
  }, [cid]);
  useEffect(() => {
    const load = async () => {
      await fetchUsers();
    };
    load();
  }, [fetchUsers]);
  return <PeopleTable users={users} fetchUsers={fetchUsers} />;
}
