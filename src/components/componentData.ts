import type { ComponentInfo } from '../types'

export const COMPONENTS: ComponentInfo[] = [
  {
    id: 'core',
    name: 'Laminated magnetic core',
    category: 'Magnetic circuit',
    description:
      'A three-limb laminated core provides a low-relief path for the alternating magnetic flux.',
    material: 'Electrical steel laminations',
    function:
      'Links the primary and secondary windings through the magnetic circuit.',
    thermal:
      'Core loss appears as heat and is represented by the illustrative 25 W core-loss assumption.',
  },
  {
    id: 'primary',
    name: 'Primary winding',
    category: 'Electrical winding',
    description:
      'The primary winding is represented by insulated conductor turns around the core limb.',
    material: 'Copper conductor with insulation',
    function:
      'Receives the 230 V illustrative supply and establishes the magnetic flux.',
    thermal:
      'Copper loss is I²R and is evaluated from the selected operating point.',
  },
  {
    id: 'secondary',
    name: 'Secondary winding',
    category: 'Electrical winding',
    description:
      'The secondary winding is represented by a separate conductor set on the opposite core limb.',
    material: 'Copper conductor with insulation',
    function:
      'Produces the 115 V illustrative output through electromagnetic induction.',
    thermal:
      'Secondary copper loss is included in the total loss calculation.',
  },
  {
    id: 'tank',
    name: 'Transformer tank',
    category: 'Mechanical enclosure',
    description:
      'A sealed tank contains the active part and the insulating oil region.',
    material: 'Steel enclosure',
    function:
      'Provides mechanical protection, oil containment, and an electrical boundary.',
    thermal:
      'The tank transfers heat from oil to the external cooling surfaces.',
  },
  {
    id: 'oil',
    name: 'Transformer oil region',
    category: 'Insulation and cooling',
    description:
      'A translucent volume represents the oil-filled region surrounding the active part.',
    material: 'Mineral insulating oil (conceptual)',
    function:
      'Provides electrical insulation and transports heat away from the active part.',
    thermal:
      'Oil circulation and cooling effectiveness are represented conceptually.',
  },
  {
    id: 'bushings',
    name: 'HV and LV bushings',
    category: 'Terminations',
    description:
      'High-voltage and low-voltage bushings provide insulated external terminations.',
    material: 'Insulating ceramic or polymer concept',
    function:
      'Connect internal winding leads to external terminals while controlling insulation stress.',
    thermal:
      'Terminal and bushing temperature are not modeled in this educational first-order model.',
  },
  {
    id: 'radiators',
    name: 'Radiator fins',
    category: 'Cooling',
    description:
      'Repeated fins represent an external cooling surface.',
    material: 'Steel fins',
    function:
      'Increase the effective surface area for heat transfer to ambient air.',
    thermal:
      'Cooling degradation reduces the effective cooling conductance.',
  },
  {
    id: 'base',
    name: 'Base and supports',
    category: 'Mechanical structure',
    description:
      'A base and structural supports provide mechanical support for the active part.',
    material: 'Steel frame',
    function:
      'Maintains alignment and carries the transformer weight.',
    thermal:
      'The support structure is not modeled thermally.',
  },
  {
    id: 'conservator',
    name: 'Conservator tank',
    category: 'Oil expansion',
    description:
      'A cylindrical expansion reservoir accommodates oil volume changes with temperature.',
    material: 'Steel reservoir',
    function:
      'Maintains oil level and provides a controlled air interface for thermal expansion.',
    thermal:
      'Oil expansion and conservator temperature are conceptual in this educational model.',
  },
  {
    id: 'earthing',
    name: 'Earthing terminal',
    category: 'Safety connection',
    description:
      'A visible grounding terminal represents the protective earth connection.',
    material: 'Copper or galvanized steel',
    function:
      'Provides a low-impedance protective-earth path for the tank and exposed metal.',
    thermal:
      'The earthing connection is not modeled thermally.',
  },
]

export function getComponentInfo(id: string): ComponentInfo {
  return (
    COMPONENTS.find((component) => component.id === id) ??
    COMPONENTS[0]
  )
}
