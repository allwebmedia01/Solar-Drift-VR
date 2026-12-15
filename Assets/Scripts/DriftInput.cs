using System.Collections.Generic;
using UnityEngine;
using UnityEngine.XR;
using UnityEngine.XR.Hands;
using UnityEngine.InputSystem;

namespace SolarDrift {
    public sealed class DriftInput {
        readonly List<XRHandSubsystem> hands = new();
        public struct Hand { public bool valid, active, brake, boost, menu, articulated; public XRHand trackedHand; public Vector3 pos, direction; public Quaternion rotation; }
        public Hand Read(XRNode node,bool wasActive) {
            var device=InputDevices.GetDeviceAtXRNode(node);
            if(device.isValid && (device.characteristics & InputDeviceCharacteristics.Controller)!=0 &&
                device.TryGetFeatureValue(UnityEngine.XR.CommonUsages.devicePosition,out Vector3 pos) &&
                device.TryGetFeatureValue(UnityEngine.XR.CommonUsages.deviceRotation,out Quaternion rot)) {
                if(device.TryGetFeatureValue(UnityEngine.XR.CommonUsages.isTracked,out bool tracked) && !tracked) return default;
                device.TryGetFeatureValue(UnityEngine.XR.CommonUsages.grip,out float grip);
                device.TryGetFeatureValue(UnityEngine.XR.CommonUsages.primaryButton,out bool brake);
                device.TryGetFeatureValue(UnityEngine.XR.CommonUsages.trigger,out float trigger);
                device.TryGetFeatureValue(UnityEngine.XR.CommonUsages.secondaryButton,out bool menu);
                return new Hand {valid=true,active=grip>(wasActive ? .35f : .55f),brake=brake,boost=trigger>.75f,menu=menu,pos=pos,rotation=rot,direction=rot*Vector3.forward};
            }
            SubsystemManager.GetSubsystems(hands);
            foreach(var sub in hands) {
                if(!sub.running) continue;
                var hand=node==XRNode.LeftHand?sub.leftHand:sub.rightHand;
                if(!hand.isTracked || !hand.GetJoint(XRHandJointID.Palm).TryGetPose(out Pose palm) ||
                   !hand.GetJoint(XRHandJointID.Wrist).TryGetPose(out Pose wrist) ||
                   !hand.GetJoint(XRHandJointID.MiddleMetacarpal).TryGetPose(out Pose middle) ||
                   !hand.GetJoint(XRHandJointID.ThumbTip).TryGetPose(out Pose thumb) ||
                   !hand.GetJoint(XRHandJointID.IndexTip).TryGetPose(out Pose index)) continue;
                Vector3 aim=(middle.position-wrist.position).normalized;
                if(aim.sqrMagnitude<.5f) continue;
                bool pinch=Vector3.Distance(thumb.position,index.position)<(wasActive ? .035f : .022f);
                bool boost=hand.GetJoint(XRHandJointID.MiddleTip).TryGetPose(out Pose tip)&&Vector3.Distance(thumb.position,tip.position)<.028f;
                bool menu=hand.GetJoint(XRHandJointID.LittleTip).TryGetPose(out Pose little)&&Vector3.Distance(thumb.position,little.position)<.026f&&!pinch;
                return new Hand {valid=true,active=pinch&&!menu,boost=boost&&!menu,menu=menu,articulated=true,trackedHand=hand,pos=palm.position,rotation=Quaternion.LookRotation(aim,palm.rotation*Vector3.up),direction=aim};
            }
            return default;
        }
        public static bool Head(out Vector3 pos,out Quaternion rot) {
            var head=InputDevices.GetDeviceAtXRNode(XRNode.Head);
            pos=Vector3.zero; rot=Quaternion.identity;
            return head.isValid && head.TryGetFeatureValue(UnityEngine.XR.CommonUsages.devicePosition,out pos) && head.TryGetFeatureValue(UnityEngine.XR.CommonUsages.deviceRotation,out rot);
        }
    }
}
