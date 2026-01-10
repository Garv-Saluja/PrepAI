import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Input from "../../components/inputs/Input";
import SpinnerLoader from "../../components/loader/SpinnerLoader";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";

const CreateSessionForm = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    role: "",
    experience: "",
    topicsToFocus: "",
    description: "",
  });

  const [resumeFile, setResumeFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (key, value) => {
    setResumeFile(null);
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleResumeChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      setError("Only PDF files allowed");
      return;
    }

    setError("");
    setResumeFile(file);
    setFormData({
      role: "",
      experience: "",
      topicsToFocus: "",
      description: "",
    });
  };

  const handleCreateSession = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setIsLoading(true);

      if (resumeFile) {
        const data = new FormData();
        data.append("resume", resumeFile);

        const res = await axiosInstance.post(
          API_PATHS.SESSION.CREATE_FROM_RESUME,
          data
        );

        const sessionId = res?.data?.sessionId;
        if (!sessionId) throw new Error("Session ID missing");

        navigate(`/interview-prep/${sessionId}`);
        return;
      }

      const { role, experience, topicsToFocus, description } = formData;

      if (!role || !experience || !topicsToFocus) {
        setError("Please fill required fields or upload resume");
        return;
      }

      const sessionRes = await axiosInstance.post(
        API_PATHS.SESSION.CREATE,
        { role, experience, topicsToFocus, description }
      );

      navigate(`/interview-prep/${sessionRes.data.session._id}`);
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white rounded-xl shadow-md p-6">
      <h3 className="text-lg font-semibold">
        Start a New Interview Journey
      </h3>

      <p className="text-xs text-slate-600 mt-1 mb-5">
        Fill details manually or upload your resume to auto-generate a session.
      </p>

      <form onSubmit={handleCreateSession} className="flex flex-col gap-4">
        <Input
          label="Target Role"
          value={formData.role}
          disabled={!!resumeFile}
          onChange={(e) => handleChange("role", e.target.value)}
          placeholder="e.g., Backend Developer"
        />

        <Input
          label="Years of Experience"
          type="number"
          value={formData.experience}
          disabled={!!resumeFile}
          onChange={(e) => handleChange("experience", e.target.value)}
          placeholder="e.g., 1, 3, 5"
        />

        <Input
          label="Topics to Focus"
          value={formData.topicsToFocus}
          disabled={!!resumeFile}
          onChange={(e) => handleChange("topicsToFocus", e.target.value)}
          placeholder="Node.js, MongoDB, System Design"
        />

        <Input
          label="Description"
          value={formData.description}
          disabled={!!resumeFile}
          onChange={(e) => handleChange("description", e.target.value)}
          placeholder="Optional goals"
        />

        {/* Divider */}
        <div className="flex items-center gap-3 my-2">
          <div className="flex-1 h-px bg-slate-200" />
          <span className="text-xs text-slate-500">OR</span>
          <div className="flex-1 h-px bg-slate-200" />
        </div>

        {/* Resume Upload */}
        <div className="border border-dashed border-slate-300 rounded-lg p-4 text-center hover:border-black transition">
          <label className="cursor-pointer flex flex-col items-center gap-2">
            <input
              type="file"
              accept="application/pdf"
              onChange={handleResumeChange}
              className="hidden"
            />

            <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center">
              📄
            </div>

            <p className="text-sm font-medium text-slate-700">
              Upload Resume (PDF)
            </p>

            <p className="text-xs text-slate-500">
              Auto-fills role, experience & topics
            </p>
          </label>

          {resumeFile && (
            <p className="mt-2 text-xs text-green-600 font-medium">
              ✓ {resumeFile.name}
            </p>
          )}
        </div>

        {error && <p className="text-xs text-red-500">{error}</p>}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-black text-white py-2.5 rounded-md
                     hover:bg-yellow-100 hover:text-black transition
                     flex justify-center items-center gap-2"
        >
          {isLoading && <SpinnerLoader />}
          Create Session
        </button>
      </form>
    </div>
  );
};

export default CreateSessionForm;
