import { Workflow } from '../models/workflow.models';

export const MOCK_WORKFLOWS: Workflow[] = [
  {
    id: 'workflow-001',
    name: 'New employee onboarding',
    description: 'Coordinate account setup, equipment, and first-week introductions.',
    owner: 'Alex Morgan',
    status: 'active',
    updatedAt: '2026-11-20T14:30:00.000Z',
  },
  {
    id: 'workflow-002',
    name: 'Invoice approval',
    description: 'Route incoming invoices to finance for review and approval.',
    owner: 'Jordan Lee',
    status: 'active',
    updatedAt: '2026-11-19T10:15:00.000Z',
  },
  {
    id: 'workflow-003',
    name: 'Customer feedback follow-up',
    description: 'Notify the account team when a customer submits feedback.',
    owner: 'Taylor Kim',
    status: 'paused',
    updatedAt: '2026-11-17T08:45:00.000Z',
  },
  {
    id: 'workflow-004',
    name: 'Quarterly access review',
    description: 'Review team access permissions at the end of each quarter.',
    owner: 'Alex Morgan',
    status: 'draft',
    updatedAt: '2026-11-15T16:20:00.000Z',
  },
  {
    id: 'workflow-005',
    name: 'Support escalation',
    description: 'Escalate unresolved support requests to the on-call lead.',
    owner: 'Casey Patel',
    status: 'active',
    updatedAt: '2026-11-13T12:05:00.000Z',
  },
  {
    id: 'workflow-006',
    name: 'Purchase request',
    description: 'Collect approvals for purchases above the team limit.',
    owner: 'Jordan Lee',
    status: 'paused',
    updatedAt: '2026-11-10T09:30:00.000Z',
  },
];
