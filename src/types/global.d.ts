// Type definitions for Web Audio API
type AudioContext = {
  createAnalyser(): AnalyserNode;
  createMediaStreamSource(stream: MediaStream): MediaStreamAudioSourceNode;
  resume(): Promise<void>;
  state: AudioContextState;
  close(): Promise<void>;
  sampleRate: number;
  currentTime: number;
  destination: AudioDestinationNode;
  onstatechange: ((this: AudioContext, ev: Event) => any) | null;
  addEventListener<K extends keyof AudioContextEventMap>(
    type: K,
    listener: (this: AudioContext, ev: AudioContextEventMap[K]) => any,
    options?: boolean | AddEventListenerOptions
  ): void;
  removeEventListener<K extends keyof AudioContextEventMap>(
    type: K,
    listener: (this: AudioContext, ev: AudioContextEventMap[K]) => any,
    options?: boolean | EventListenerOptions
  ): void;
};

type AnalyserNode = {
  fftSize: number;
  frequencyBinCount: number;
  getByteFrequencyData(array: Uint8Array): void;
  getFloatFrequencyData(array: Float32Array): void;
  getByteTimeDomainData(array: Uint8Array): void;
  getFloatTimeDomainData(array: Float32Array): void;
  minDecibels: number;
  maxDecibels: number;
  smoothingTimeConstant: number;
};

type MediaStreamAudioSourceNode = {
  connect(destination: AudioNode): void;
  disconnect(): void;
  mediaStream: MediaStream;
};

type AudioDestinationNode = AudioNode & {
  maxChannelCount: number;
};

type AudioNode = {
  connect(destinationNode: AudioNode, output?: number, input?: number): AudioNode;
  connect(destinationParam: AudioParam, output?: number): void;
  disconnect(): void;
  disconnect(output: number): void;
  disconnect(destinationNode: AudioNode): void;
  disconnect(destinationNode: AudioNode, output: number): void;
  disconnect(destinationNode: AudioNode, output: number, input: number): void;
  disconnect(destinationParam: AudioParam): void;
  disconnect(destinationParam: AudioParam, output: number): void;
  context: AudioContext;
  numberOfInputs: number;
  numberOfOutputs: number;
  channelCount: number;
  channelCountMode: ChannelCountMode;
  channelInterpretation: ChannelInterpretation;
};

type AudioParam = {
  value: number;
  automationRate: AutomationRate;
  defaultValue: number;
  minValue: number;
  maxValue: number;
  setValueAtTime(value: number, startTime: number): AudioParam;
  linearRampToValueAtTime(value: number, endTime: number): AudioParam;
  exponentialRampToValueAtTime(value: number, endTime: number): AudioParam;
  setTargetAtTime(target: number, startTime: number, timeConstant: number): AudioParam;
  setValueCurveAtTime(values: Float32Array, startTime: number, duration: number): AudioParam;
  cancelScheduledValues(cancelTime: number): AudioParam;
  cancelAndHoldAtTime(cancelTime: number): AudioParam;
};

type AudioContextState = 'suspended' | 'running' | 'closed';
type ChannelCountMode = 'max' | 'clamped-max' | 'explicit';
type ChannelInterpretation = 'speakers' | 'discrete';
type AutomationRate = 'a-rate' | 'k-rate';

// Extend the Window interface
declare global {
  interface Window {
    AudioContext: {
      new (contextOptions?: AudioContextOptions): AudioContext;
      prototype: AudioContext;
    };
    webkitAudioContext: {
      new (contextOptions?: AudioContextOptions): AudioContext;
      prototype: AudioContext;
    };
  }
}

// Type for the audio context options
type AudioContextOptions = {
  latencyHint?: AudioContextLatencyCategory | number;
  sampleRate?: number;
};

type AudioContextLatencyCategory = 'balanced' | 'interactive' | 'playback';

// Type for the audio context events
type AudioContextEventMap = {
  statechange: Event;
};

// Type for the audio node options
type AudioNodeOptions = {
  channelCount?: number;
  channelCountMode?: ChannelCountMode;
  channelInterpretation?: ChannelInterpretation;
};

type AudioWorkletNode = AudioNode & {
  port: MessagePort;
  onprocessorerror: ((this: AudioWorkletNode, ev: Event) => any) | null;
  parameters: AudioParamMap;
};

type AudioParamMap = {
  get(name: string): AudioParam | undefined;
  has(name: string): boolean;
  entries(): IterableIterator<[string, AudioParam]>;
  keys(): IterableIterator<string>;
  values(): IterableIterator<AudioParam>;
  [Symbol.iterator](): IterableIterator<[string, AudioParam]>;
  readonly size: number;
};

type AudioWorkletProcessor = {
  port: MessagePort;
};

type AudioWorkletProcessorConstructor = new (options?: AudioWorkletNodeOptions) => AudioWorkletProcessor;
