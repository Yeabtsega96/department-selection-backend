import {
    validateCreateAnnouncement,
    validateGetAnnouncements,
    validateUpdateAnnouncement,
} from "./announcements.validation.js"
import { 
         archiveAnnouncement,
         createAnnouncement,
         getAnnouncementById,
         getAnnouncements,
         deleteAnnouncement,
         updateAnnouncement,
         publishAnnouncement,
         unpublishAnnouncement

 } from "./announcements.service.js"


export async function createAnnouncementController(req, res, next) {
      try {
        const validation = validateCreateAnnouncement(req.body);

        if(!validation.valid) {
            return res.status(400).json({
                success: false,
                message: "Validation failed.",
                errors: validation.errors,
            });
        }

        const announcement = await createAnnouncement({
            data: validation.data,
            createdBy: req.user.id,
        });
        return res.status(201).json({
            success: true,
            message: "Announcement created successfully.",
            data: announcement,
        });
      } catch (error){
        next(error);
      }
}
export async function getAnnouncementsController(req, res, next) {
     try {
        const validation = validateGetAnnouncements(req.query);

        if(!validation.valid){
            return res.status(400).json({
                success: false,
                message: "Validation failed.",
                errors: validation.errors,
            });
        }
            const result = await getAnnouncements(validation.data, req.user) ;
            return res.status(200).json({
                success: true,
                count: result.data.length,
                data: result.data,
                pagination: result.pagination,
            });
     } catch (error) {
        next(error);
     }
}

export async function getAnnouncementByIdController(req, res, next) {
    try {
        const announcement = await getAnnouncementById(req.params.id, req.user);

        return res.status(200).json({
            success: true,
            data: announcement,
        });
    } catch (error) {
        next(error);
    }
}

export async function updateAnnouncementController(req, res, next) {
     try {
        const validation = validateUpdateAnnouncement(req.body);

        if(!validation.valid) {
            return res.status(400).json({
                success: false,
                message:"Validation failed.",
                errors: validation.errors,
            });
        }
        const announcement = await updateAnnouncement({
            id: req.params.id,
            data: validation.data,
            updatedBy: req.user.id,
        })
        return res.status(200).json({
            success: true,
            message: "Announcement updated successfully.",
            data: announcement,
        });
     } catch(error) {
        next(error);
     }
}

export async function publishAnnouncementController(req, res, next) {
     try {
        const announcement = await publishAnnouncement({
            id: req.params.id,
            updatedBy: req.user.id,
        })

        return res.status(200).json({
            success: true,
            message: "Announcement published successfully.",
            data: announcement,
        });
     } catch (error) {
        next(error)
     }
}

export async function unPublishAnnouncementController(req, res, next) {
    try {
        const announcement = await unpublishAnnouncement({
            id: req.params.id,
            updatedBy: req.user.id,
        })

        return res.status(200).json({
            success: true,
            message: "Announcement unpublished to draft successfully.",
            data: announcement,
        });
    } catch (error){
        next(error);
    }  
}
export async function archiveAnnouncementController(req, res, next) {
      try {
        const announcement = await archiveAnnouncement({
            id: req.params.id,
            updatedBy: req.user.id,
        });
        return res.status(200).json({
            success: true,
            message: "Announcement archived successfully.",
            data: announcement,
        });
      } catch(error) {
        next(error);
      }
}
export async function deleteAnnouncementController(req, res, next) {
     try {
        const result = await deleteAnnouncement(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Announcement deleted successfully.",
            data: result,
        });
     } catch (error){
      next(error);
     }
}