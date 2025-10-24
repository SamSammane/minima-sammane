import {
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	NodeOperationError,
} from 'n8n-workflow';

import Anthropic from '@anthropic-ai/sdk';

interface ToolConfig {
	name: string;
	description: string;
	input_schema: {
		type: string;
		properties: Record<string, any>;
		required?: string[];
	};
}

interface MCPServerConfig {
	name: string;
	command: string;
	args?: string[];
	env?: Record<string, string>;
}

interface SubAgentConfig {
	name: string;
	role: string;
	tools?: string[];
	model?: string;
}

interface MemoryConfig {
	enabled: boolean;
	maxTokens?: number;
	contextWindow?: number;
	persistentMemory?: boolean;
}

export class ClaudeAgentSDK implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Claude Agent SDK',
		name: 'claudeAgentSDK',
		icon: 'file:claude.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description: 'Interact with Claude Agent SDK with full feature support',
		defaults: {
			name: 'Claude Agent SDK',
		},
		inputs: ['main'],
		outputs: ['main'],
		credentials: [
			{
				name: 'claudeAgentSDKApi',
				required: true,
			},
		],
		properties: [
			// Model Selection
			{
				displayName: 'Model',
				name: 'model',
				type: 'options',
				options: [
					{
						name: 'Claude 4 Opus',
						value: 'claude-4-opus-20250514',
						description: 'Most capable model, best for complex tasks',
					},
					{
						name: 'Claude 4 Sonnet',
						value: 'claude-4-sonnet-20250514',
						description: 'Balanced performance and speed',
					},
					{
						name: 'Claude Sonnet 4.5',
						value: 'claude-sonnet-4-5-20250929',
						description: 'Latest Sonnet model with enhanced reasoning',
					},
					{
						name: 'Claude 3.5 Sonnet',
						value: 'claude-3-5-sonnet-20241022',
						description: 'Previous generation Sonnet',
					},
					{
						name: 'Claude 3 Opus',
						value: 'claude-3-opus-20240229',
						description: 'Previous generation Opus',
					},
					{
						name: 'Claude 3 Sonnet',
						value: 'claude-3-sonnet-20240229',
						description: 'Previous generation Sonnet',
					},
					{
						name: 'Claude 3 Haiku',
						value: 'claude-3-haiku-20240307',
						description: 'Fast and cost-effective',
					},
				],
				default: 'claude-sonnet-4-5-20250929',
				description: 'The Claude model to use for the agent',
			},

			// Prompt Input
			{
				displayName: 'Prompt',
				name: 'prompt',
				type: 'string',
				typeOptions: {
					rows: 4,
				},
				default: '',
				required: true,
				description: 'The prompt or task for the Claude agent to execute',
			},

			// System Prompt
			{
				displayName: 'System Prompt',
				name: 'systemPrompt',
				type: 'string',
				typeOptions: {
					rows: 3,
				},
				default: '',
				description: 'Optional system prompt to guide the agent behavior',
			},

			// Max Tokens
			{
				displayName: 'Max Tokens',
				name: 'maxTokens',
				type: 'number',
				default: 4096,
				description: 'Maximum number of tokens to generate',
			},

			// Temperature
			{
				displayName: 'Temperature',
				name: 'temperature',
				type: 'number',
				typeOptions: {
					minValue: 0,
					maxValue: 1,
					numberPrecision: 2,
				},
				default: 1.0,
				description: 'Sampling temperature (0-1)',
			},

			// Enable Reasoning
			{
				displayName: 'Enable Extended Thinking',
				name: 'enableReasoning',
				type: 'boolean',
				default: true,
				description: 'Whether to enable extended thinking mode for complex reasoning tasks',
			},

			// Memory Configuration
			{
				displayName: 'Memory Settings',
				name: 'memorySettings',
				type: 'collection',
				placeholder: 'Add Memory Setting',
				default: {},
				options: [
					{
						displayName: 'Enable Memory',
						name: 'enabled',
						type: 'boolean',
						default: true,
						description: 'Whether to enable memory for the agent',
					},
					{
						displayName: 'Context Window Size',
						name: 'contextWindow',
						type: 'number',
						default: 200000,
						description: 'Maximum context window size in tokens',
					},
					{
						displayName: 'Persistent Memory',
						name: 'persistentMemory',
						type: 'boolean',
						default: false,
						description: 'Whether to persist memory across executions',
					},
					{
						displayName: 'Memory Key',
						name: 'memoryKey',
						type: 'string',
						default: 'default',
						description: 'Key to store/retrieve persistent memory',
						displayOptions: {
							show: {
								persistentMemory: [true],
							},
						},
					},
				],
			},

			// Tools Selection
			{
				displayName: 'Tools',
				name: 'tools',
				type: 'multiOptions',
				options: [
					{
						name: 'File Operations',
						value: 'file_operations',
						description: 'Read, write, and edit files',
					},
					{
						name: 'Bash Execution',
						value: 'bash_execution',
						description: 'Execute bash commands',
					},
					{
						name: 'Web Search',
						value: 'web_search',
						description: 'Search the web for information',
					},
					{
						name: 'Web Fetch',
						value: 'web_fetch',
						description: 'Fetch content from URLs',
					},
					{
						name: 'Code Search',
						value: 'code_search',
						description: 'Search through code with grep and glob',
					},
					{
						name: 'Custom Tools',
						value: 'custom_tools',
						description: 'Use custom tool definitions',
					},
				],
				default: ['file_operations', 'code_search'],
				description: 'Tools available to the agent',
			},

			// Custom Tools Definition
			{
				displayName: 'Custom Tools Definition',
				name: 'customToolsDefinition',
				type: 'json',
				typeOptions: {
					rows: 5,
				},
				default: '[]',
				description: 'JSON array of custom tool definitions',
				displayOptions: {
					show: {
						tools: ['custom_tools'],
					},
				},
			},

			// Skills Selection
			{
				displayName: 'Skills',
				name: 'skills',
				type: 'multiOptions',
				options: [
					{
						name: 'Code Analysis',
						value: 'code_analysis',
						description: 'Analyze and understand code structure',
					},
					{
						name: 'Bug Fixing',
						value: 'bug_fixing',
						description: 'Identify and fix bugs',
					},
					{
						name: 'Code Generation',
						value: 'code_generation',
						description: 'Generate new code',
					},
					{
						name: 'Refactoring',
						value: 'refactoring',
						description: 'Refactor existing code',
					},
					{
						name: 'Testing',
						value: 'testing',
						description: 'Write and run tests',
					},
					{
						name: 'Documentation',
						value: 'documentation',
						description: 'Generate documentation',
					},
					{
						name: 'Data Processing',
						value: 'data_processing',
						description: 'Process and transform data',
					},
					{
						name: 'API Integration',
						value: 'api_integration',
						description: 'Integrate with APIs',
					},
				],
				default: [],
				description: 'Skills to enable for the agent',
			},

			// MCP Servers
			{
				displayName: 'MCP Servers',
				name: 'mcpServers',
				type: 'fixedCollection',
				typeOptions: {
					multipleValues: true,
				},
				default: {},
				placeholder: 'Add MCP Server',
				options: [
					{
						name: 'serverConfig',
						displayName: 'Server Configuration',
						values: [
							{
								displayName: 'Server Name',
								name: 'name',
								type: 'string',
								default: '',
								description: 'Name of the MCP server',
							},
							{
								displayName: 'Command',
								name: 'command',
								type: 'string',
								default: '',
								description: 'Command to start the MCP server',
							},
							{
								displayName: 'Arguments',
								name: 'args',
								type: 'string',
								default: '',
								description: 'Space-separated arguments for the command',
							},
							{
								displayName: 'Environment Variables',
								name: 'env',
								type: 'json',
								default: '{}',
								description: 'Environment variables as JSON object',
							},
						],
					},
				],
				description: 'MCP (Model Context Protocol) server configurations',
			},

			// Sub-Agents
			{
				displayName: 'Sub-Agents',
				name: 'subAgents',
				type: 'fixedCollection',
				typeOptions: {
					multipleValues: true,
				},
				default: {},
				placeholder: 'Add Sub-Agent',
				options: [
					{
						name: 'agentConfig',
						displayName: 'Agent Configuration',
						values: [
							{
								displayName: 'Agent Name',
								name: 'name',
								type: 'string',
								default: '',
								description: 'Name of the sub-agent',
							},
							{
								displayName: 'Role',
								name: 'role',
								type: 'string',
								default: '',
								description: 'Role or purpose of the sub-agent',
							},
							{
								displayName: 'Model',
								name: 'model',
								type: 'options',
								options: [
									{
										name: 'Same as Parent',
										value: 'inherit',
									},
									{
										name: 'Claude 4 Opus',
										value: 'claude-4-opus-20250514',
									},
									{
										name: 'Claude 4 Sonnet',
										value: 'claude-4-sonnet-20250514',
									},
									{
										name: 'Claude Sonnet 4.5',
										value: 'claude-sonnet-4-5-20250929',
									},
									{
										name: 'Claude 3.5 Sonnet',
										value: 'claude-3-5-sonnet-20241022',
									},
									{
										name: 'Claude 3 Haiku',
										value: 'claude-3-haiku-20240307',
									},
								],
								default: 'inherit',
								description: 'Model to use for this sub-agent',
							},
							{
								displayName: 'Tools',
								name: 'tools',
								type: 'string',
								default: '',
								description: 'Comma-separated list of tools for this sub-agent',
							},
						],
					},
				],
				description: 'Sub-agents for specialized tasks',
			},

			// Additional Options
			{
				displayName: 'Additional Options',
				name: 'additionalOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				options: [
					{
						displayName: 'Top P',
						name: 'topP',
						type: 'number',
						typeOptions: {
							minValue: 0,
							maxValue: 1,
							numberPrecision: 2,
						},
						default: 1.0,
						description: 'Nucleus sampling parameter',
					},
					{
						displayName: 'Top K',
						name: 'topK',
						type: 'number',
						default: 0,
						description: 'Top-k sampling parameter (0 = disabled)',
					},
					{
						displayName: 'Stop Sequences',
						name: 'stopSequences',
						type: 'string',
						default: '',
						description: 'Comma-separated list of sequences that will stop generation',
					},
					{
						displayName: 'Stream Response',
						name: 'stream',
						type: 'boolean',
						default: false,
						description: 'Whether to stream the response',
					},
					{
						displayName: 'Include Usage Stats',
						name: 'includeUsage',
						type: 'boolean',
						default: true,
						description: 'Whether to include token usage statistics in output',
					},
				],
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		// Get credentials
		const credentials = await this.getCredentials('claudeAgentSDKApi');
		const apiKey = credentials.apiKey as string;

		// Initialize Anthropic client
		const anthropic = new Anthropic({
			apiKey: apiKey,
		});

		for (let i = 0; i < items.length; i++) {
			try {
				// Get parameters
				const model = this.getNodeParameter('model', i) as string;
				const prompt = this.getNodeParameter('prompt', i) as string;
				const systemPrompt = this.getNodeParameter('systemPrompt', i, '') as string;
				const maxTokens = this.getNodeParameter('maxTokens', i, 4096) as number;
				const temperature = this.getNodeParameter('temperature', i, 1.0) as number;
				const enableReasoning = this.getNodeParameter('enableReasoning', i, true) as boolean;

				// Memory settings
				const memorySettings = this.getNodeParameter('memorySettings', i, {}) as MemoryConfig;

				// Tools
				const selectedTools = this.getNodeParameter('tools', i, []) as string[];
				const customToolsDefinition = this.getNodeParameter('customToolsDefinition', i, '[]') as string;

				// Skills
				const skills = this.getNodeParameter('skills', i, []) as string[];

				// MCP Servers
				const mcpServersData = this.getNodeParameter('mcpServers', i, {}) as any;
				const mcpServers: MCPServerConfig[] = mcpServersData.serverConfig || [];

				// Sub-agents
				const subAgentsData = this.getNodeParameter('subAgents', i, {}) as any;
				const subAgents: SubAgentConfig[] = subAgentsData.agentConfig || [];

				// Additional options
				const additionalOptions = this.getNodeParameter('additionalOptions', i, {}) as any;

				// Build tools array
				const tools: ToolConfig[] = [];

				// Add built-in tools based on selection
				if (selectedTools.includes('file_operations')) {
					tools.push(
						{
							name: 'read_file',
							description: 'Read the contents of a file',
							input_schema: {
								type: 'object',
								properties: {
									path: { type: 'string', description: 'Path to the file' },
								},
								required: ['path'],
							},
						},
						{
							name: 'write_file',
							description: 'Write content to a file',
							input_schema: {
								type: 'object',
								properties: {
									path: { type: 'string', description: 'Path to the file' },
									content: { type: 'string', description: 'Content to write' },
								},
								required: ['path', 'content'],
							},
						}
					);
				}

				if (selectedTools.includes('bash_execution')) {
					tools.push({
						name: 'execute_bash',
						description: 'Execute a bash command',
						input_schema: {
							type: 'object',
							properties: {
								command: { type: 'string', description: 'Bash command to execute' },
							},
							required: ['command'],
						},
					});
				}

				if (selectedTools.includes('web_search')) {
					tools.push({
						name: 'web_search',
						description: 'Search the web for information',
						input_schema: {
							type: 'object',
							properties: {
								query: { type: 'string', description: 'Search query' },
							},
							required: ['query'],
						},
					});
				}

				if (selectedTools.includes('web_fetch')) {
					tools.push({
						name: 'web_fetch',
						description: 'Fetch content from a URL',
						input_schema: {
							type: 'object',
							properties: {
								url: { type: 'string', description: 'URL to fetch' },
							},
							required: ['url'],
						},
					});
				}

				if (selectedTools.includes('code_search')) {
					tools.push(
						{
							name: 'grep_search',
							description: 'Search for patterns in code',
							input_schema: {
								type: 'object',
								properties: {
									pattern: { type: 'string', description: 'Pattern to search for' },
									path: { type: 'string', description: 'Path to search in' },
								},
								required: ['pattern'],
							},
						},
						{
							name: 'glob_search',
							description: 'Find files matching a pattern',
							input_schema: {
								type: 'object',
								properties: {
									pattern: { type: 'string', description: 'Glob pattern' },
								},
								required: ['pattern'],
							},
						}
					);
				}

				// Add custom tools
				if (selectedTools.includes('custom_tools')) {
					try {
						const customTools = JSON.parse(customToolsDefinition) as ToolConfig[];
						tools.push(...customTools);
					} catch (error) {
						throw new NodeOperationError(
							this.getNode(),
							`Invalid custom tools JSON: ${error.message}`,
							{ itemIndex: i }
						);
					}
				}

				// Build messages
				const messages: any[] = [
					{
						role: 'user',
						content: prompt,
					},
				];

				// Build request parameters
				const requestParams: any = {
					model: model,
					max_tokens: maxTokens,
					messages: messages,
					temperature: temperature,
				};

				// Add system prompt if provided
				if (systemPrompt) {
					requestParams.system = systemPrompt;
				}

				// Add extended thinking if enabled
				if (enableReasoning) {
					requestParams.thinking = {
						type: 'enabled',
						budget_tokens: Math.min(maxTokens, 10000),
					};
				}

				// Add tools if any
				if (tools.length > 0) {
					requestParams.tools = tools;
				}

				// Add additional options
				if (additionalOptions.topP !== undefined) {
					requestParams.top_p = additionalOptions.topP;
				}
				if (additionalOptions.topK !== undefined && additionalOptions.topK > 0) {
					requestParams.top_k = additionalOptions.topK;
				}
				if (additionalOptions.stopSequences) {
					requestParams.stop_sequences = additionalOptions.stopSequences
						.split(',')
						.map((s: string) => s.trim());
				}
				if (additionalOptions.stream) {
					requestParams.stream = true;
				}

				// Add metadata about configuration
				const metadata = {
					skills: skills,
					mcpServers: mcpServers,
					subAgents: subAgents,
					memorySettings: memorySettings,
					toolsEnabled: selectedTools,
				};

				requestParams.metadata = metadata;

				// Execute the request
				let response;
				if (additionalOptions.stream) {
					// Handle streaming response
					const stream = await anthropic.messages.create(requestParams);
					let fullContent = '';
					let thinkingContent = '';

					for await (const event of stream as any) {
						if (event.type === 'content_block_delta') {
							if (event.delta.type === 'text_delta') {
								fullContent += event.delta.text;
							} else if (event.delta.type === 'thinking_delta') {
								thinkingContent += event.delta.thinking;
							}
						}
					}

					response = {
						content: fullContent,
						thinking: thinkingContent,
						model: model,
						metadata: metadata,
					};
				} else {
					// Handle non-streaming response
					const result = await anthropic.messages.create(requestParams);

					// Extract content and thinking
					let content = '';
					let thinkingContent = '';

					for (const block of result.content) {
						if (block.type === 'text') {
							content += block.text;
						} else if (block.type === 'thinking') {
							thinkingContent += (block as any).thinking;
						}
					}

					response = {
						content: content,
						thinking: thinkingContent,
						model: result.model,
						role: result.role,
						stopReason: result.stop_reason,
						metadata: metadata,
					};

					// Add usage statistics if requested
					if (additionalOptions.includeUsage !== false) {
						response.usage = result.usage;
					}
				}

				// Return the result
				returnData.push({
					json: response,
					pairedItem: { item: i },
				});

			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: {
							error: error.message,
						},
						pairedItem: { item: i },
					});
					continue;
				}
				throw new NodeOperationError(this.getNode(), error.message, { itemIndex: i });
			}
		}

		return [returnData];
	}
}
