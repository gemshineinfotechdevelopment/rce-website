const express = require("express");
const router = express.Router();
const { getHealthStatus } = require("../controllers/statusController");
const upload = require("../middleware/upload");
const { uploadFile } = require("../controllers/uploadController");
const {
  getBootstrapData,
  getSiteContent,
  updateSiteContent,
  getGallery,
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
  getVideos,
  createVideo,
  updateVideo,
  deleteVideo,
  getStats,
  getProjects,
  getEvents,
  getStories,
  createStory,
  updateStory,
  deleteStory,
  getPillars,
  createPillar,
  updatePillar,
  deletePillar,
  getActivities,
  createActivity,
  updateActivity,
  deleteActivity,
  getAchievements,
  createAchievement,
  updateAchievement,
  deleteAchievement,
  getMonthlyEvents,
  createMonthlyEvent,
  updateMonthlyEvent,
  deleteMonthlyEvent,
  joinClub,
  registerForProject,
  updateProjectRegistrationStatus,
  deleteProjectRegistration,
  makeDonation,
  submitContact,
  subscribeNewsletter,
  getAdminData,
  createEvent,
  updateEvent,
  deleteEvent,
  createProject,
  updateProject,
  deleteProject,
  updateStats,
  updateVolunteerStatus,
  deleteVolunteer,
  updateInquiryStatus,
  deleteInquiry,
  deleteDonation,
  adminLogin,
  updateAdminCredentials
} = require("../controllers/clubController");
// Health check endpoint
router.get("/health", getHealthStatus);

// Message endpoint
router.get("/message", (req, res) => {
  res.json({
    message: "Vanakkam! RCE Social Service Club Backend is active on port " + (process.env.PORT || 5000),
  });
});


// ==========================================
// Public Content & Site Data Endpoints
// ==========================================
router.get("/bootstrap", getBootstrapData);
router.get("/content", getSiteContent);
router.post("/content", updateSiteContent);
router.put("/content", updateSiteContent);

router.get("/stats", getStats);
router.get("/projects", getProjects);
router.get("/events", getEvents);
router.get("/stories", getStories);
router.get("/pillars", getPillars);
router.get("/gallery", getGallery);
router.get("/videos", getVideos);
router.post("/videos", createVideo);
router.put("/videos/:id", updateVideo);
router.delete("/videos/:id", deleteVideo);

// Public User Form Submissions
router.post("/join", joinClub);
router.post("/registrations", registerForProject);
router.post("/projects/:id/register", registerForProject);
router.post("/donate", makeDonation);
router.post("/contact", submitContact);
router.post("/newsletter", subscribeNewsletter);

// ==========================================
// Admin Management Endpoints
// ==========================================
router.post("/admin/login", adminLogin);
router.put("/admin/credentials", updateAdminCredentials);
router.patch("/admin/credentials", updateAdminCredentials);
router.get("/admin/submissions", getAdminData);

// Volunteer Records
router.patch("/admin/volunteers/:id", updateVolunteerStatus);
router.delete("/admin/volunteers/:id", deleteVolunteer);

// Project / Event Registrations
router.patch("/admin/registrations/:id", updateProjectRegistrationStatus);
router.delete("/admin/registrations/:id", deleteProjectRegistration);

// Inquiries & Messages
router.patch("/admin/inquiries/:id", updateInquiryStatus);
router.delete("/admin/inquiries/:id", deleteInquiry);

// Donations
router.delete("/admin/donations/:receiptNo", deleteDonation);

// Events / Drives Management (CRUD)
router.post("/events", createEvent);
router.put("/events/:id", updateEvent);
router.patch("/events/:id", updateEvent);
router.delete("/events/:id", deleteEvent);

// Projects Management (CRUD)
router.post("/projects", createProject);
router.put("/projects/:id", updateProject);
router.patch("/projects/:id", updateProject);
router.delete("/projects/:id", deleteProject);

// Testimonial Stories Management (CRUD)
router.post("/stories", createStory);
router.put("/stories/:id", updateStory);
router.patch("/stories/:id", updateStory);
router.delete("/stories/:id", deleteStory);

// Leadership Pillars Management (CRUD)
router.post("/pillars", createPillar);
router.put("/pillars/:id", updatePillar);
router.patch("/pillars/:id", updatePillar);
router.delete("/pillars/:id", deletePillar);

// Daily Activity / Routine Management (CRUD)
router.get("/activities", getActivities);
router.post("/activities", createActivity);
router.put("/activities/:id", updateActivity);
router.patch("/activities/:id", updateActivity);
router.delete("/activities/:id", deleteActivity);

// RCE Achievements & Honors Management (CRUD)
router.get("/achievements", getAchievements);
router.post("/achievements", createAchievement);
router.put("/achievements/:id", updateAchievement);
router.patch("/achievements/:id", updateAchievement);
router.delete("/achievements/:id", deleteAchievement);

// Monthly Constant Events Carousel Management (CRUD)
router.get("/monthly-events", getMonthlyEvents);
router.post("/monthly-events", createMonthlyEvent);
router.put("/monthly-events/:id", updateMonthlyEvent);
router.patch("/monthly-events/:id", updateMonthlyEvent);
router.delete("/monthly-events/:id", deleteMonthlyEvent);

// Gallery Photos Management (CRUD)
router.post("/gallery", createGalleryItem);
router.put("/gallery/:id", updateGalleryItem);
router.patch("/gallery/:id", updateGalleryItem);
router.delete("/gallery/:id", deleteGalleryItem);

// Stats Update
router.post("/stats/update", updateStats);

// Image File Upload Endpoint (Supports both Multipart FormData & Base64 JSON)
router.post("/upload", (req, res, next) => {
  upload.single("file")(req, res, (err) => {
    if (err) {
      console.warn("Multer notice:", err.message);
      // Even if multer fails on mime or boundary, allow fallback to json base64 in uploadFile
      if (req.body && req.body.image) {
        return uploadFile(req, res);
      }
      return res.status(400).json({ success: false, message: err.message });
    }
    uploadFile(req, res);
  });
});

module.exports = router;
