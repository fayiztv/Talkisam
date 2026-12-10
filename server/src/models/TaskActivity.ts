import mongoose, { Schema, type Document, type Types } from 'mongoose';

export type ActivityType =
  | 'created'
  | 'assigned'
  | 'status_changed'
  | 'priority_changed'
  | 'deadline_changed'
  | 'details_updated'
  | 'comment_added';

export interface ITaskActivity {
  taskId: Types.ObjectId;
  managerId: Types.ObjectId;
  actorId: Types.ObjectId;
  type: ActivityType;
  from?: string;
  to?: string;
  message?: string;
  createdAt: Date;
}

export interface ITaskActivityDocument extends ITaskActivity, Document {
  _id: Types.ObjectId;
}

const taskActivitySchema = new Schema<ITaskActivityDocument>(
  {
    taskId: {
      type: Schema.Types.ObjectId,
      ref: 'Task',
      required: true,
    },
    managerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    actorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: [
        'created',
        'assigned',
        'status_changed',
        'priority_changed',
        'deadline_changed',
        'details_updated',
        'comment_added',
      ],
      required: true,
    },
    from: {
      type: String,
    },
    to: {
      type: String,
    },
    message: {
      type: String,
      maxlength: 1000,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    toJSON: {
      transform(_doc, ret: Record<string, unknown>) {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

taskActivitySchema.index({ taskId: 1, createdAt: 1 });
taskActivitySchema.index({ managerId: 1, createdAt: -1 });
taskActivitySchema.index({ createdAt: -1 });

export const TaskActivity = mongoose.model<ITaskActivityDocument>(
  'TaskActivity',
  taskActivitySchema
);
