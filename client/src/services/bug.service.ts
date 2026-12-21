
import api from "./api";

export interface Bug {
  _id: string;
  title: string;
  description: string;
  project: {
    _id: string;
    name: string;
    key: string;
  };
  reporter: {
    _id: string;
    name: string;
    email: string;
  };
  assignee: {
    _id: string;
    name: string;
    email: string;
  } | null;
  status: string;
  priority: string;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BugListResponse {
  success: boolean;
  count: number;
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  data: Bug[];
}

export const getAllBugs = async (
  search = "",
  status = "",
  priority = ""
): Promise<BugListResponse> => {
  const response = await api.get("/bugs", {
    params: {
      search: search || undefined,
      status: status || undefined,
      priority: priority || undefined,
    },
  });

  return response.data;
};

export interface CreateBugInput {
  title: string;
  description: string;
  projectId: string;
  priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  assigneeId?: string;
}

export const createBug = async (input: CreateBugInput) => {
  const response = await api.post("/bugs", input);
  return response.data;
};

export interface Developer {
  _id: string;
  name: string;
  email: string;
  role: string;
}

export const getProjectDevelopers = async (
  projectId: string
): Promise<Developer[]> => {
  const response = await api.get(
    `/projects/${projectId}/developers`
  );
  return response.data.data;
};

export const getBugById = async (bugId: string): Promise<Bug> => {
  const response = await api.get(`/bugs/${bugId}`);
  return response.data.data;
};

export interface Comment {
  _id: string;
  content: string;
  author: {
    _id: string;
    name: string;
    email: string;
  };
  createdAt: string;
}

export const getBugComments = async (
  bugId: string
): Promise<Comment[]> => {
  const response = await api.get(`/bugs/${bugId}/comments`);
  return response.data.data;
};

export const addBugComment = async (
  bugId: string,
  content: string
) => {
  const response = await api.post(`/bugs/${bugId}/comments`, {
    content,
  });
  return response.data;
};

export interface BugActivity {
  _id: string;
  action: string;
  details: string;
  user: {
    name: string;
    email: string;
  };
  createdAt: string;
}

export const getBugActivities = async (
  bugId: string
): Promise<BugActivity[]> => {
  const response = await api.get(`/bugs/${bugId}/activities`);
  return response.data.data;
};

export const updateBugStatus = async (
  bugId: string,
  status: string
) => {
  const response = await api.patch(`/bugs/${bugId}/status`, {
    status,
  });
  return response.data;
};
