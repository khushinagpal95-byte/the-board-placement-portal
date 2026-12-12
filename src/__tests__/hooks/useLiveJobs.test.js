import { renderHook, act, waitFor } from "@testing-library/react";
import useLiveJobs from "../../hooks/useLiveJobs.js";
import { fetchLiveJobs } from "../../services/jobsApi.js";

// jest.mock replaces the real API service with a fake, so no network call is ever made
jest.mock("../../services/jobsApi.js");

const fakeJobs = [{ id: "live-1", title: "Dev" }, { id: "live-2", title: "Designer" }];

describe("useLiveJobs (loading / error / retry)", () => {
  test("starts in the loading state", async () => {
    fetchLiveJobs.mockResolvedValue(fakeJobs);
    const { result } = renderHook(() => useLiveJobs());
    expect(result.current.loading).toBe(true);
    expect(result.current.jobs).toEqual([]);
    await waitFor(() => expect(result.current.loading).toBe(false)); // let the promise settle
  });

  test("on success it stores the jobs and stops loading", async () => {
    fetchLiveJobs.mockResolvedValue(fakeJobs);
    const { result } = renderHook(() => useLiveJobs());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.jobs).toEqual(fakeJobs);
    expect(result.current.error).toBe("");
  });

  test("on failure it stores the error message", async () => {
    fetchLiveJobs.mockRejectedValue(new Error("Network down"));
    const { result } = renderHook(() => useLiveJobs());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe("Network down");
    expect(result.current.jobs).toEqual([]);
  });

  test("retry() tries again and can recover from an error", async () => {
    fetchLiveJobs.mockRejectedValueOnce(new Error("Network down")).mockResolvedValueOnce(fakeJobs);
    const { result } = renderHook(() => useLiveJobs());
    await waitFor(() => expect(result.current.error).toBe("Network down"));

    act(() => { result.current.retry(); });

    await waitFor(() => expect(result.current.jobs).toEqual(fakeJobs));
    expect(result.current.error).toBe("");
    expect(fetchLiveJobs).toHaveBeenCalledTimes(2);
  });

  test("passes an AbortSignal and aborts it when the component unmounts", async () => {
    fetchLiveJobs.mockResolvedValue(fakeJobs);
    const { unmount } = renderHook(() => useLiveJobs());
    const signal = fetchLiveJobs.mock.calls[0][0];
    expect(signal.aborted).toBe(false);
    unmount();
    expect(signal.aborted).toBe(true);
  });
});
