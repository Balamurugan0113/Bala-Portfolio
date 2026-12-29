export interface ProjectFile {
  name: string;
  language: string;
  content: string;
}

const PROJECT_FILE_LOADERS: Record<string, () => Promise<ProjectFile[]>> = {
  'info-campus': async () => {
    const [timetableService] = await Promise.all([
      import('../projects/info-campus/timetable_service.py?raw'),
    ]);
    return [
      { name: 'timetable_service.py', language: 'python', content: timetableService.default },
    ];
  },
  'tn-scheme-assistant': async () => {
    const [retriever, graph] = await Promise.all([
      import('../projects/tn-scheme-assistant/retriever.py?raw'),
      import('../projects/tn-scheme-assistant/graph.py?raw'),
    ]);
    return [
      { name: 'retriever.py', language: 'python', content: retriever.default },
      { name: 'graph.py', language: 'python', content: graph.default },
    ];
  },
  'loadx': async () => {
    const [securityService, k6ScriptBuilder] = await Promise.all([
      import('../projects/loadx/security_service.py?raw'),
      import('../projects/loadx/k6_script_builder.py?raw'),
    ]);
    return [
      { name: 'security_service.py', language: 'python', content: securityService.default },
      { name: 'k6_script_builder.py', language: 'python', content: k6ScriptBuilder.default },
    ];
  },
  'visionai': async () => {
    const [yoloService, websocket] = await Promise.all([
      import('../projects/visionai/yolo_service.py?raw'),
      import('../projects/visionai/websocket.py?raw'),
    ]);
    return [
      { name: 'yolo_service.py', language: 'python', content: yoloService.default },
      { name: 'websocket.py', language: 'python', content: websocket.default },
    ];
  },
  'ai-assistant-suite': async () => {
    const [responseValidator] = await Promise.all([
      import('../projects/ai-assistant-suite/response_validator.py?raw'),
    ]);
    return [
      { name: 'response_validator.py', language: 'python', content: responseValidator.default },
    ];
  },
};

export async function loadProjectFiles(id: string): Promise<ProjectFile[]> {
  const loader = PROJECT_FILE_LOADERS[id];
  if (!loader) {
    return [];
  }
  return loader();
}
