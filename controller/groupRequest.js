const requestModel = require('../model/groupRequest')
const groupModel = require('../model/group')
const userModel = require('../model/user')

exports.createRequest = async(req, res) => {
    try {
        const {id} = req.user
        console.log(id)
        // const groupId = req.params.id
        const { groupId } = req.params
        const group = await groupModel.findById(groupId);
        if(!group) {
            return res.status(400).json({
                message: 'Group not found'
            })
        }
        // check if user is already a member of the group
        const isMember = group.members.find((member) => member.toString() === id)
        if(isMember){
            return res.status(400).json({
                message: "Already a member"
            })
        }
        // check if user has a pending request
        const pendingRequest = await requestModel.findOne({userId: id. groupId, status: 'Pending'})

        if(!pendingRequest){
            return res.status(400).json({
                message: "You have a pending request"
            })
        }
        // find user and check if user still exists
        const user = await userModel.findById(id)
        console.log(user);
        
        if(!user) {
            return res.status(404).json({
                message: 'User not found'
            })
        }
        // check if user is already a member 
        const request = new requestModel({
            groupId,
            groupName: group.groupName,
            userId: id,
            userInfo: user.fullname,
        });
        await request.save()
        res.status(200).json({
            message: 'Request sent successfully',
            data: request
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

exports.acceptRequest = async(req, res) => {
    try {
        const adminId = req.user.id;
        const { requestId } = req.params;
        const request = await requestModel.findById(requestId)
        if (!request){
            return res.status(404).json({
                message: 'Request not found'
            })
        }

        if (request.status === 'Accepted' || request.status === 'Rejected'){
            return res.status(400).json({
                message: 'Request already processed'
            })
        }

        console.log('Request ID', request.groupId)
        const group = await groupModel.findById(request.groupId)
        console.log('Group', group)
        if(!group){
            return res.status(404).json({
                message: 'Group not found'
            })
        }

        // check if user is already a member of the group
        const isMember = group.members.find((member) => member.toString() === request.userId.toString());
        if(isMember){
            return res.status(400).json({
                message: "Already a member"
            })
        }
        // confirm the admin ID
        if (group.createdBy.toString() !== adminId){
            return res.status(403).json({
                message: 'Unauthorized not an admin'
            })
        }

        group.members.push(request.userId);
        request.status = 'Accepted';


        await group.save()
        await request.save();

        res.status(200).json({
            message: 'Request sent successfully',
            data: request
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

exports.allRequestForAdmin = async(req, res) => {
    try {
        const { id } = req.user;
        const { groupId } = req.params;

        const group = await groupModel.findById(groupId)
        if(!group){
            return res.status(404).json({
                message: 'Group not found'
            })
        }
        if (group.createdBy.toString() !== id){
            return res.status(403).json({
                message: 'Unauthorized to view request, not an admin'
            })
        }
        const requests = await requestModel.find({ groupId})
        res.status(200).json({
            message: 'Request sent successfully',
            data: requests
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

exports.rejectRequest = async (req, res) => {
    try {
        const adminId = req.user.id;
        const { requestId } = req.params;
        const request = await requestModel.findById(requestId)
        if(!request) {
            return res.status(404).json({
                message: 'Request not found'
            })
        }
        if (request.status === 'Accepted' || request.status === 'Rejected'){
            return res.status(400).json({
                message: 'Request already processed'
            })
        }

        const group = await groupModel.findById(request.groupId)
        if(!group){
            return res.status(404).json({
                message: 'Group not found'
            })
        }
        if (group.createdBy.toString() !== adminId){
            return res.status(403).json({
                message: 'Unauthorized not an admin'
            })
        }
        request.status = 'Rejected';
        await request.save();

        res.status(200).json({
            message: 'Request rejected successfully',
            data: request
        })

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}