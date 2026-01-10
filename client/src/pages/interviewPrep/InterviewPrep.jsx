import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import moment from "moment";
import { AnimatePresence, motion } from "framer-motion";
import { LuCircleAlert, LuListCollapse } from "react-icons/lu";
import SpinnerLoader from "../../components/loader/SpinnerLoader";
import { toast } from "react-hot-toast";
import DashboardLayout from "../../components/layouts/DashboardLayot";
import RoleInfoHeader from "./components/RoleInfoHeader";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";
import QuestionCard from "../../components/cards/QuestionCard";
import AiResponsePreview from "./components/AiResponsePrewiew";
import Drawer from "../../components/Drawer";
import SkeletonLoader from "../../components/loader/SkeletonLoader";

const InterviewPrep = () => {
  const { sessionId } = useParams();

  const [sessionData, setSessionData] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [openLeanMoreDrawer, setOpenLeanMoreDrawer] = useState(false);
  const [explanation, setExplanation] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdateLoader, setIsUpdateLoader] = useState(false);

  /* ---------------------------------------
       FETCH SESSION DETAILS
  --------------------------------------- */
  const fetchSessionDetailsById = async () => {
    try {
      const response = await axiosInstance.get(
        API_PATHS.SESSION.GET_ONE(sessionId)
      );

      if (response.data?.session) {
        setSessionData(response.data.session);
      }
    } catch (error) {
      console.error("Fetch session error:", error);
      toast.error("Failed to load session.");
    }
  };

  /* ---------------------------------------
      AI CONCEPT EXPLANATION (FIXED)
  --------------------------------------- */
const generateConceptExplanation = async (question) => {
  try {
    setErrorMsg("");
    setExplanation(null);
    setIsLoading(true);
    setOpenLeanMoreDrawer(true);

    const res = await axiosInstance.post(
      API_PATHS.AI.GENERATE_EXPLANATION,
      { question }
    );

    let raw = res.data;
    let title = "Interview Concept Explanation";
    let text = "";

    // Object response
    if (typeof raw === "object" && raw !== null) {
      title = raw.title || title;
      text = raw.explanation || "";
    }

    // String response (JSON OR text)
    else if (typeof raw === "string") {
      try {
        const parsed = JSON.parse(raw);
        title = parsed.title || title;
        text = parsed.explanation || raw;
      } catch {
        text = raw;
      }
    }

    // 🔥 HARD CLEAN (NO JSON CAN SURVIVE THIS)
    text = text
      .replace(/^\s*Interview Concept Explanation/i, "")
      .replace(/\{[\s\S]*?"explanation"\s*:\s*"/i, "")
      .replace(/"\s*\}$/i, "")
      .replace(/^\s*\{[\s\S]*?\}/, "")
      .trim();

    setExplanation({
      title,
      explanation: text,
    });
  } catch (err) {
    console.error("Explanation error:", err);
    setErrorMsg("Failed to generate explanation");
  } finally {
    setIsLoading(false);
  }
};



  /* ---------------------------------------
     PIN TOGGLE
  --------------------------------------- */
  const toggleQuestionPinStatus = async (questionId) => {
    try {
      const response = await axiosInstance.post(
        API_PATHS.QUESTION.PIN(questionId)
      );

      if (response.data?.question) {
        fetchSessionDetailsById();
      }
    } catch (error) {
      console.error("Pin error:", error);
    }
  };

  /* ---------------------------------------
      LOAD MORE QUESTIONS
  --------------------------------------- */
  const uploadMoreQuestions = async () => {
    try {
      setIsUpdateLoader(true);

      const aiResponse = await axiosInstance.post(
        API_PATHS.AI.GENERATE_QUESTIONS,
        {
          role: sessionData?.role,
          experience: sessionData?.experience,
          topicsToFocus: sessionData?.topicsToFocus,
          numberOfQuestions: 10,
        }
      );

      const generatedQuestions = aiResponse.data;

      const response = await axiosInstance.post(
        API_PATHS.QUESTION.ADD_TO_SESSION,
        {
          sessionId,
          questions: generatedQuestions,
        }
      );

      if (response.data) {
        toast.success("Added more questions!");
        fetchSessionDetailsById();
      }
    } catch (error) {
      console.error("Load more questions error:", error);
      setErrorMsg("Failed to add more questions.");
    } finally {
      setIsUpdateLoader(false);
    }
  };

  useEffect(() => {
    if (!sessionId) {
      toast.error("Session ID missing.");
      return;
    }
    fetchSessionDetailsById();
  }, [sessionId]);

  return (
    <DashboardLayout>
      <RoleInfoHeader
        role={sessionData?.role || ""}
        topicsToFocus={sessionData?.topicsToFocus || ""}
        experience={sessionData?.experience || "-"}
        questions={sessionData?.questions?.length || "-"}
        description={sessionData?.description || ""}
        lastUpdated={
          sessionData?.updatedAt
            ? moment(sessionData.updatedAt).format("DD MMM YYYY")
            : ""
        }
      />

      <div className="container mx-auto pt-4 pb-4 px-4 md:px-8">
        <h2 className="text-lg font-semibold">Interview Q & A</h2>

        <div className="grid grid-cols-12 gap-4 mt-5 mb-10">
          <div
            className={`col-span-12 ${
              openLeanMoreDrawer ? "md:col-span-7" : "md:col-span-8"
            }`}
          >
            <AnimatePresence>
              {sessionData?.questions?.map((data, index) => (
                <motion.div
                  key={data._id}
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{
                    duration: 0.4,
                    type: "spring",
                    stiffness: 100,
                    delay: index * 0.1,
                    damping: 15,
                  }}
                >
                  <QuestionCard
                    question={data.question}
                    answer={data.answer}
                    onLearnMore={() =>
                      generateConceptExplanation(data.question)
                    }
                    isPinned={data.isPinned}
                    onTogglePin={() => toggleQuestionPinStatus(data._id)}
                  />

                  {!isLoading &&
                    sessionData?.questions?.length === index + 1 && (
                      <div className="flex justify-center mt-5">
                        <button
                          className="flex items-center gap-3 text-sm text-white font-medium bg-black px-5 py-2 rounded cursor-pointer"
                          disabled={isUpdateLoader}
                          onClick={uploadMoreQuestions}
                        >
                          {isUpdateLoader ? (
                            <SpinnerLoader />
                          ) : (
                            <LuListCollapse className="text-lg" />
                          )}
                          Load More
                        </button>
                      </div>
                    )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* ---------------- DRAWER ---------------- */}
        <Drawer
          isOpen={openLeanMoreDrawer}
          onClose={() => setOpenLeanMoreDrawer(false)}
          title={isLoading ? "Generating explanation..." : explanation?.title}
        >
          {/* Error */}
          {errorMsg && (
            <p className="flex gap-2 text-sm text-amber-600 font-medium">
              <LuCircleAlert className="mt-1" /> {errorMsg}
            </p>
          )}

          {/* Loading */}
          {isLoading && <SkeletonLoader />}

          {/* Explanation */}
          {!isLoading && explanation?.explanation && (
            <AiResponsePreview content={explanation.explanation} />
          )}
        </Drawer>
      </div>
    </DashboardLayout>
  );
};

export default InterviewPrep;
