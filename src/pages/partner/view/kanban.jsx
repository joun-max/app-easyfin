import KanbanBoard from '@/views/pages/kanban/KanbanBoard';
import React from 'react';
import { AclSubjectEnum } from '@/configs/acl';

function kanban() {
  return <KanbanBoard />;
}

kanban.acl = { action: 'manage', subject: AclSubjectEnum.KANBAN };

export default kanban;
