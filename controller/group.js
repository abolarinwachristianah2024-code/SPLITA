const groupModel = require('../model/group');
// const userModel = require('../model/user');
// const userModel = require('../model/user')

exports.createGroup = async(req, res) => {
    // console.log(req.headers.authorization.split(" ")[1])
    try {
        const{ groupName, contributionAmount, contributionFreq, payoutFreq, describeGroup, totalMembers } = req.body

        const group = {
            groupName,
            contributionAmount,
            contributionFreq, 
            payoutFreq,
            describeGroup,
            totalMembers,
            createdBy: req.user.id, 
        }
        
        const newGroup = new groupModel(group)
        const groups = await groupModel.find()
        newGroup.members.push(req.user.id)
        await newGroup.save()
        min = 2,
        max = 12
        if(totalMembers > max){
            return res.status(400).json({
                message: "Maximum number of members exceeded"
            })
        }else if(totalMembers <= min){
            return res.status(400).json({
                message: "Minimum number of members not reached"
            })
        }else{
            return res.status(200).json({
                message: "Group created successfully",
                data: newGroup,
                count: groups.length
            })
        }
    } catch (error) {
        console.log(error)
        res.status(500).json({
            message: "Something went wrong"
        })
    }
}

exports.getAll = async (req, res) =>{
    try {
        const allGroups = await groupModel.find().populate('members', 'fullname username isVerified')
        return res.status(200).json({
            message: "Groups found",
            data: allGroups
        })
    } catch (error) {
        console.log(error.message)
        return res.status(500).json({
            message: "Something went wrong"
        })
    }
}

exports.getOne = async (req, res, next) =>{
    try {
        // const{ id } = req.params
       const groupId = req.params.id;
       const group = await groupModel.findById(groupId).populate('members', 'fullname username phone');

        if(!group){
            console.log(group)
            return res.status(404).json({
            message: "Group not found",
            })
        }
        return res.status(200).json({
            message: "Group found",
            data: group
        })
    } catch (error) {
        next(error)
    }
}

exports.removeMemberFromGroup = async(req, res) => {
    try {
        const { id } = req.user;
        const { groupId, memberId } = req.params;
        const group = await groupModel.findById(groupId)
        if(!group){
            console.log(group)
            return res.status(404).json({
            message: "Group not found",
            })
        }
        console.log(id)
        console.log(group.createdBy)
        
        if(group.createdBy.toString() !== id){
            return res.status(403).json({
                message: "Unauthorized access, not an admin"
            })
        }

        if(group.createdBy.toString() === memberId){
            return res.status(403).json({
                message: "Unauthorized access, cannot remove admin"
            })
        }
        const memberIndex = group.members.findIndex((element) => element.toString() === memberId)
        if(memberIndex == -1){
            return res.status(404).json({
                message: "User is not a member of this group"
            })
        }
        group.members.splice(memberIndex, 1);
        await group.save()

        return res.status(200).json({
            message: "Member removed successfully",
            data: group
        })
    } catch (error) {
        console.log(error.message)
        return res.status(500).json({
            message: "Something went wrong"
        })
    }
}