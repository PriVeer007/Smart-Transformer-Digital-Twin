export interface SensorComponentInfo {
  id: string
  name: string
  category: string
  description: string
  function: string
}

export const SENSOR_COMPONENTS: SensorComponentInfo[] = [
  {
    id: 'enclosure',
    name: 'Sensor enclosure',
    category: 'Mechanical protection',
    description: 'A sealed industrial housing protects the electronics from dust, moisture, and vibration.',
    function: 'Provides mechanical protection and an electrical boundary.',
  },
  {
    id: 'gasket',
    name: 'Sealing gasket',
    category: 'Environmental seal',
    description: 'A compressible gasket forms the enclosure seal.',
    function: 'Keeps environmental contaminants away from the internal circuit.',
  },
  {
    id: 'pcb',
    name: 'Main PCB',
    category: 'Circuit substrate',
    description: 'A four-layer signal board carries power, analog, digital, and RF routes.',
    function: 'Supports all electronics and routes their electrical connections.',
  },
  {
    id: 'sensing-element',
    name: 'Sensing element',
    category: 'Analog sensor',
    description: 'A calibrated transducer converts the measured physical quantity into a small analog signal.',
    function: 'Produces the raw measurement used by the signal chain.',
  },
  {
    id: 'adc',
    name: 'Analog-to-digital converter',
    category: 'Signal conditioning',
    description: 'A low-noise ADC converts the conditioned analog signal to digital values.',
    function: 'Provides a stable digital sample for the microcontroller.',
  },
  {
    id: 'mcu',
    name: 'Microcontroller',
    category: 'Processing',
    description: 'The MCU runs filtering, diagnostics, calibration, and communication logic.',
    function: 'Processes sensor samples and prepares health data.',
  },
  {
    id: 'power-regulator',
    name: 'Power regulator',
    category: 'Power supply',
    description: 'A switching regulator converts the input supply to stable logic voltages.',
    function: 'Supplies regulated voltage to the analog and digital circuits.',
  },
  {
    id: 'terminal-block',
    name: 'Terminal block',
    category: 'Electrical interface',
    description: 'A rugged terminal block connects power, ground, and field signals.',
    function: 'Provides the external wiring interface.',
  },
  {
    id: 'wireless',
    name: 'Wireless module',
    category: 'Communication',
    description: 'A radio module sends processed measurements to the monitoring gateway.',
    function: 'Transmits health and telemetry information.',
  },
  {
    id: 'antenna',
    name: 'RF antenna',
    category: 'Communication',
    description: 'A compact antenna radiates the wireless signal from the sensor housing.',
    function: 'Provides the RF communication link.',
  },
  {
    id: 'status-led',
    name: 'Status LED',
    category: 'Indication',
    description: 'A visible LED indicates power, data activity, and fault status.',
    function: 'Provides immediate local status feedback.',
  },
  {
    id: 'cable-harness',
    name: 'Cable harness',
    category: 'Internal wiring',
    description: 'Insulated conductors connect the terminal block, PCB, and sensing element.',
    function: 'Carries power and measurement signals inside the sensor.',
  },
  {
    id: 'crystal',
    name: 'Clock crystal',
    category: 'Timing',
    description: 'A silver metal-can crystal supplies the MCU with a precise reference clock.',
    function: 'Provides stable timing for sampling and communications.',
  },
  {
    id: 'capacitors',
    name: 'Decoupling capacitors',
    category: 'Power integrity',
    description: 'Blue ceramic and electrolytic capacitors stabilize local supply rails.',
    function: 'Filters supply noise and supplies transient current.',
  },
  {
    id: 'resistors',
    name: 'Precision resistor array',
    category: 'Analog network',
    description: 'Tan SMD resistors form gain, bias, pull-up, and reference networks.',
    function: 'Sets signal gain and establishes accurate bias levels.',
  },
  {
    id: 'rf-shield',
    name: 'RF EMI shield',
    category: 'EMI protection',
    description: 'A silver plated enclosure shields the radio circuit from external noise.',
    function: 'Contains RF emissions and improves radio immunity.',
  },
  {
    id: 'connector',
    name: 'Signal connector',
    category: 'Internal interface',
    description: 'A white keyed connector joins the PCB to the external measurement cable.',
    function: 'Provides a removable internal signal connection.',
  },
  {
    id: 'screws',
    name: 'Enclosure screws',
    category: 'Mechanical hardware',
    description: 'Stainless steel fasteners secure the enclosure and preserve the seal.',
    function: 'Maintains enclosure alignment and environmental protection.',
  },
]

export function getSensorComponentInfo(id: string): SensorComponentInfo {
  return (
    SENSOR_COMPONENTS.find((component) => component.id === id) ??
    SENSOR_COMPONENTS[0]
  )
}
