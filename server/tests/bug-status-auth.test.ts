import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  findBugById: vi.fn(),
  findUserById: vi.fn(),
  findProject: vi.fn(),
  createActivity: vi.fn(),
}));

vi.mock("../src/models/Bug.js", () => ({
  default: {
    findById: mocks.findBugById,
  },
}));

vi.mock("../src/models/User.js", () => ({
  default: {
    findById: mocks.findUserById,
  },
}));

vi.mock("../src/models/Project.js", () => ({
  default: {
    findOne: mocks.findProject,
  },
}));

vi.mock("../src/services/activity.service.js", () => ({
  createActivity: mocks.createActivity,
}));

import { updateBugStatus } from "../src/services/bug.service.js";

describe("updateBugStatus project authorization", () => {
  const userId = "507f1f77bcf86cd799439011";
  const bugId = "607f1f77bcf86cd799439012";

  beforeEach(() => {
    mocks.findBugById.mockReset();
    mocks.findUserById.mockReset();
    mocks.findProject.mockReset();
    mocks.createActivity.mockReset();
  });

  const setupAdmin = () => {
    const bug = {
      _id: bugId,
      project: "707f1f77bcf86cd799439013",
      status: "OPEN",
      save: vi.fn().mockResolvedValue(undefined),
    };

    mocks.findBugById.mockResolvedValue(bug);
    mocks.findUserById.mockResolvedValue({
      role: "ADMIN",
      isActive: true,
    });

    return bug;
  };

  it("denies an Admin who is not a member of the bug's project", async () => {
    setupAdmin();
    mocks.findProject.mockResolvedValue(null);

    await expect(
      updateBugStatus(bugId, userId, "IN_PROGRESS")
    ).rejects.toThrow("You are not authorized to update this bug");

    expect(mocks.findProject).toHaveBeenCalledWith({
      _id: "707f1f77bcf86cd799439013",
      members: userId,
    });
  });

  it("allows an Admin member to perform an allowed status transition", async () => {
    const bug = setupAdmin();
    mocks.findProject.mockResolvedValue({ _id: bug.project });

    await updateBugStatus(bugId, userId, "IN_PROGRESS");

    expect(bug.status).toBe("IN_PROGRESS");
    expect(bug.save).toHaveBeenCalledOnce();
    expect(mocks.createActivity).toHaveBeenCalledOnce();
  });
});
