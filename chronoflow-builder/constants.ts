import { Node, Edge, MarkerType } from 'reactflow';

export const initialNodes: Node[] = [
  {
    id: '1',
    type: 'triggerNode',
    position: { x: 400, y: 50 },
    data: { 
      label: 'Schedule Trigger', 
      subLabel: 'every morning',
      icon: 'CalendarClock',
      status: 'idle'
    },
  },
  {
    id: '2',
    type: 'decisionNode',
    position: { x: 400, y: 200 },
    data: { 
      label: 'Check New User Count',
      icon: 'GitFork',
      status: 'idle' 
    },
  },
  {
    id: '3',
    type: 'actionNode',
    position: { x: 150, y: 400 },
    selected: true, // Initially selected to show the panel
    data: { 
      label: 'Send Email Digest', 
      subLabel: 'Success 1:42:19 AM',
      icon: 'Mail',
      status: 'success',
      config: {
        enabled: true,
        recipient: 'email.cenn@gmail.com',
        subject: 'Daily Digest',
        body: '<B class>/Sendo Email B</ly>',
        isEncrypted: false,
        jsonPayload: `{\n  "name": "webhook",\n  "email": "areiero@gmail.com",\n  "subject": "Check New User",\n  "codes": {\n    "payload": {\n      "index": "DDigest Digest",\n      "email": "true"\n    }\n  }\n}`
      }
    },
  },
  {
    id: '4',
    type: 'actionNode',
    position: { x: 650, y: 400 },
    data: { 
      label: 'Log to Database', 
      subLabel: '',
      icon: 'Database',
      status: 'warning',
      statusMessage: 'Connection timed out retrying...'
    },
  },
  {
    id: '5',
    type: 'actionNode',
    position: { x: 150, y: 550 },
    data: { 
      label: 'Trigger Webhook to Analytics', 
      icon: 'Webhook',
      status: 'idle' 
    },
  },
  {
    id: '6',
    type: 'actionNode',
    position: { x: 150, y: 700 },
    data: { 
      label: 'Update System Status', 
      icon: 'CheckCircle',
      status: 'success' 
    },
  },
];

export const initialEdges: Edge[] = [
  { 
    id: 'e1-2', 
    source: '1', 
    target: '2', 
    type: 'smoothstep',
    markerEnd: { type: MarkerType.ArrowClosed, color: '#6b7280' },
    style: { stroke: '#6b7280' }
  },
  { 
    id: 'e2-3', 
    source: '2', 
    target: '3', 
    type: 'smoothstep',
    label: 'Yes',
    labelStyle: { fill: '#9ca3af', fontSize: 11 },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#6b7280' },
    style: { stroke: '#6b7280' }
  },
  { 
    id: 'e2-4', 
    source: '2', 
    target: '4', 
    type: 'smoothstep',
    label: 'No',
    labelStyle: { fill: '#9ca3af', fontSize: 11 },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#6b7280' },
    style: { stroke: '#6b7280' }
  },
  { 
    id: 'e3-5', 
    source: '3', 
    target: '5', 
    type: 'smoothstep',
    markerEnd: { type: MarkerType.ArrowClosed, color: '#6b7280' },
    style: { stroke: '#6b7280' }
  },
  { 
    id: 'e5-6', 
    source: '5', 
    target: '6', 
    type: 'smoothstep',
    markerEnd: { type: MarkerType.ArrowClosed, color: '#6b7280' },
    style: { stroke: '#6b7280' }
  },
];