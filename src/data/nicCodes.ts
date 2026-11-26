/**
 * National Industrial Classification (NIC-2008) — curated common-MSME subset.
 *
 * Source: NIC-2008 (Central Statistical Organisation, MoSPI). The Udyam portal asks for
 * one or more NIC activities via cascading 2-digit (Division) -> 4-digit (Class) ->
 * 5-digit (Sub-class) dropdowns, filtered by activity type (Manufacturing / Services /
 * Trading), plus a "Search NIC Code" box.
 *
 * This is a CURATED subset of frequently-registered MSME activities — not the full
 * ~1300 sub-class tree. Anything not listed can be entered manually as a 5-digit code
 * in the requirements form (the automation then types it into the portal's NIC search).
 */

export type NicActivityType = 'Manufacturing' | 'Services' | 'Trading';

export interface NicSubclass {
  nic5: string;
  title: string;
  type: NicActivityType;
}

export interface NicClass {
  nic4: string;
  title: string;
  subclasses: NicSubclass[];
}

export interface NicDivision {
  nic2: string;
  title: string;
  classes: NicClass[];
}

/** Flat searchable entry (one per 5-digit sub-class). */
export interface NicIndexEntry {
  nic2: string;
  nic4: string;
  nic5: string;
  title: string;
  divisionTitle: string;
  classTitle: string;
  type: NicActivityType;
}

/** One NIC activity as stored in the `nic_activities` requirement field. */
export interface NicActivity {
  activity_type: NicActivityType;
  nic2: string;
  nic4: string;
  nic5: string;
  description: string;
}

// Compact builders to keep the dataset readable.
const M: NicActivityType = 'Manufacturing';
const S: NicActivityType = 'Services';
const T: NicActivityType = 'Trading';
const sub = (nic5: string, title: string, type: NicActivityType): NicSubclass => ({ nic5, title, type });
const cls = (nic4: string, title: string, subclasses: NicSubclass[]): NicClass => ({ nic4, title, subclasses });
const div = (nic2: string, title: string, classes: NicClass[]): NicDivision => ({ nic2, title, classes });

export const NIC_TREE: NicDivision[] = [
  // ============================ MANUFACTURING ============================
  div('10', 'Manufacture of food products', [
    cls('1040', 'Manufacture of vegetable and animal oils and fats', [
      sub('10402', 'Manufacture of vegetable oils and fats excluding corn oil', M),
    ]),
    cls('1050', 'Manufacture of dairy products', [
      sub('10501', 'Manufacture of pasteurised milk (plain or flavoured)', M),
      sub('10504', 'Manufacture of cream, butter, cheese, curd, ghee, khoya etc.', M),
    ]),
    cls('1061', 'Manufacture of grain mill products', [
      sub('10611', 'Flour milling', M),
      sub('10612', 'Rice milling', M),
      sub('10613', 'Dal (pulses) milling', M),
    ]),
    cls('1071', 'Manufacture of bakery products', [
      sub('10711', 'Manufacture of bread', M),
      sub('10712', 'Manufacture of biscuits, cakes, pastries, rusks etc.', M),
    ]),
    cls('1073', 'Manufacture of cocoa, chocolate and sugar confectionery', [
      sub('10734', 'Manufacture of sweetmeats including dairy based sweetmeats', M),
    ]),
    cls('1079', 'Manufacture of other food products n.e.c.', [
      sub('10795', 'Grinding and processing of spices', M),
      sub('10796', 'Manufacture of papads, appalam and similar food products', M),
    ]),
  ]),
  div('13', 'Manufacture of textiles', [
    cls('1312', 'Weaving of textiles', [
      sub('13121', 'Weaving, manufacture of cotton and cotton mixture fabrics', M),
    ]),
    cls('1313', 'Finishing of textiles', [
      sub('13136', 'Activity related to screen printing', M),
    ]),
    cls('1392', 'Manufacture of made-up textile articles, except apparel', [
      sub('13921', 'Manufacture of curtains, bed covers and furnishings', M),
    ]),
  ]),
  div('14', 'Manufacture of wearing apparel', [
    cls('1410', 'Manufacture of wearing apparel, except fur apparel', [
      sub('14101', 'Manufacture of all types of textile garments and clothing accessories', M),
      sub('14105', 'Custom tailoring', M),
    ]),
  ]),
  div('15', 'Manufacture of leather and related products', [
    cls('1512', 'Manufacture of luggage, handbags and the like, saddlery and harness', [
      sub('15121', 'Manufacture of travel goods like suitcase, bags, holdalls etc.', M),
    ]),
    cls('1520', 'Manufacture of footwear', [
      sub('15201', 'Manufacture of leather footwear such as shoes, sandals, chappals', M),
    ]),
  ]),
  div('16', 'Manufacture of wood and products of wood and cork, except furniture', [
    cls('1622', "Manufacture of builders' carpentry and joinery", [
      sub('16221', 'Manufacture of structural wooden goods (doors, windows, frames etc.)', M),
    ]),
    cls('1629', 'Manufacture of other products of wood; articles of cork, straw', [
      sub('16294', 'Manufacture of various articles made of bamboo, cane and grass', M),
    ]),
  ]),
  div('17', 'Manufacture of paper and paper products', [
    cls('1702', 'Manufacture of corrugated paper and paperboard and containers', [
      sub('17022', 'Manufacture of corrugated paper board containers', M),
      sub('17023', 'Manufacture of card board boxes', M),
    ]),
    cls('1709', 'Manufacture of other articles of paper and paperboard', [
      sub('17093', 'Manufacture of printing, writing and photocopying paper ready for use', M),
    ]),
  ]),
  div('18', 'Printing and reproduction of recorded media', [
    cls('1811', 'Printing', [
      sub('18112', 'Printing of magazines, periodicals, books, brochures, posters etc.', M),
      sub('18119', 'Other printing activities like screen printing other than textile', M),
    ]),
  ]),
  div('20', 'Manufacture of chemicals and chemical products', [
    cls('2023', 'Manufacture of soap and detergents, cleaning and polishing preparations', [
      sub('20231', 'Manufacture of soap all forms', M),
      sub('20233', 'Manufacture of detergent and similar washing agents excluding soap', M),
      sub('20238', 'Manufacture of agarbatti and other preparations which operate by burning', M),
    ]),
  ]),
  div('21', 'Manufacture of pharmaceuticals, medicinal chemical and botanical products', [
    cls('2100', 'Manufacture of pharmaceuticals, medicinal chemical and botanical products', [
      sub('21002', 'Manufacture of allopathic pharmaceutical preparations', M),
      sub('21003', "Manufacture of 'ayurvedic' or 'unani' pharmaceutical preparation", M),
    ]),
  ]),
  div('22', 'Manufacture of rubber and plastics products', [
    cls('2219', 'Manufacture of other rubber products', [
      sub('22199', 'Manufacture of other rubber products n.e.c.', M),
    ]),
    cls('2220', 'Manufacture of plastics products', [
      sub('22201', 'Manufacture of semi-finished plastic products (sheets, film, foil etc.)', M),
      sub('22203', 'Manufacture of plastic articles for the packing of goods', M),
    ]),
  ]),
  div('23', 'Manufacture of other non-metallic mineral products', [
    cls('2392', 'Manufacture of clay building materials', [
      sub('23921', 'Manufacture of bricks', M),
    ]),
    cls('2395', 'Manufacture of articles of concrete, cement and plaster', [
      sub('23952', 'Manufacture of articles of concrete, cement or artificial stone (tiles etc.)', M),
      sub('23954', 'Manufacture of R.C.C. bricks and blocks', M),
    ]),
  ]),
  div('25', 'Manufacture of fabricated metal products, except machinery and equipment', [
    cls('2511', 'Manufacture of structural metal products', [
      sub('25111', 'Manufacture of doors, windows, frames, shutters, rolling shutters, gates', M),
    ]),
    cls('2592', 'Machining; treatment and coating of metals', [
      sub('25920', 'Machining; treatment and coating of metals', M),
    ]),
    cls('2593', 'Manufacture of cutlery, hand tools and general hardware', [
      sub('25933', 'Manufacture of hand tools such as pliers, screwdrivers, press tools etc.', M),
    ]),
    cls('2599', 'Manufacture of other fabricated metal products n.e.c.', [
      sub('25991', 'Manufacture of metal fasteners (nails, rivets, nuts, bolts, screws etc.)', M),
      sub('25994', 'Manufacture of metal household articles (utensils, pots, pans etc.)', M),
    ]),
  ]),
  div('26', 'Manufacture of computer, electronic and optical products', [
    cls('2610', 'Manufacture of electronic components', [
      sub('26104', 'Manufacture of bare printed circuit boards, loading of components on PCBs', M),
    ]),
    cls('2620', 'Manufacture of computers and peripheral equipment', [
      sub('26201', 'Manufacture of desktop, laptop and hand-held computers and servers', M),
    ]),
  ]),
  div('27', 'Manufacture of electrical equipment', [
    cls('2710', 'Manufacture of electric motors, generators, transformers', [
      sub('27103', 'Manufacture of electric motors (except IC engine starting motors)', M),
    ]),
    cls('2732', 'Manufacture of other electronic and electric wires and cables', [
      sub('27320', 'Manufacture of other electronic and electric wires and cables', M),
    ]),
    cls('2740', 'Manufacture of electric lighting equipment', [
      sub('27400', 'Manufacture of electric lighting equipment', M),
    ]),
    cls('2750', 'Manufacture of domestic appliances', [
      sub('27501', 'Manufacture of domestic electric appliances (refrigerators, mixers etc.)', M),
    ]),
  ]),
  div('28', 'Manufacture of machinery and equipment n.e.c.', [
    cls('2811', 'Manufacture of engines and turbines, except aircraft, vehicle and cycle engines', [
      sub('28110', 'Manufacture of engines and turbines, except aircraft, vehicle and cycle engines', M),
    ]),
    cls('2813', 'Manufacture of other pumps, compressors, taps and valves', [
      sub('28132', 'Manufacture of other pumps, compressors, taps and valves etc.', M),
    ]),
    cls('2819', 'Manufacture of other general-purpose machinery', [
      sub('28199', 'Manufacture of other general purpose machinery n.e.c.', M),
    ]),
  ]),
  div('29', 'Manufacture of motor vehicles, trailers and semi-trailers', [
    cls('2930', 'Manufacture of parts and accessories for motor vehicles', [
      sub('29301', 'Manufacture of diverse parts and accessories for motor vehicles', M),
    ]),
  ]),
  div('31', 'Manufacture of furniture', [
    cls('3100', 'Manufacture of furniture', [
      sub('31001', 'Manufacture of furniture made of wood', M),
      sub('31003', 'Manufacture of furniture primarily of metal', M),
    ]),
  ]),
  div('32', 'Other manufacturing', [
    cls('3211', 'Manufacture of jewellery and related articles', [
      sub('32111', 'Manufacture of jewellery of gold, silver and other precious metals', M),
    ]),
    cls('3290', 'Other manufacturing n.e.c.', [
      sub('32909', 'Manufacture of other articles n.e.c.', M),
    ]),
  ]),

  // ============================== SERVICES ===============================
  div('33', 'Repair and installation of machinery and equipment', [
    cls('3312', 'Repair of machinery', [
      sub('33121', 'Repair and maintenance of engines and turbines', S),
    ]),
    cls('3320', 'Installation of industrial machinery and equipment', [
      sub('33200', 'Installation of industrial machinery and equipment', S),
    ]),
  ]),
  div('43', 'Specialized construction activities', [
    cls('4321', 'Electrical installation', [
      sub('43211', 'Installation of electrical wiring and fittings', S),
    ]),
    cls('4322', 'Plumbing, heat and air-conditioning installation', [
      sub('43221', 'Installation of plumbing for water, gas and sanitation equipment', S),
    ]),
    cls('4330', 'Building completion and finishing', [
      sub('43303', 'Interior and exterior painting, glazing, plastering and decorating', S),
    ]),
  ]),
  div('45', 'Wholesale and retail trade and repair of motor vehicles and motorcycles', [
    cls('4520', 'Maintenance and repair of motor vehicles', [
      sub('45200', 'Maintenance and repair of motor vehicles', S),
    ]),
    cls('4540', 'Sale, maintenance and repair of motorcycles and related parts', [
      sub('45403', 'Maintenance and repair of motor cycles, mopeds, scooters and three wheelers', S),
      sub('45402', 'Wholesale or retail sale of parts and accessories of motorcycles', T),
    ]),
  ]),
  div('49', 'Land transport and transport via pipelines', [
    cls('4923', 'Freight transport by road', [
      sub('49231', 'Motorised road freight transport', S),
    ]),
  ]),
  div('52', 'Warehousing and support activities for transportation', [
    cls('5210', 'Warehousing and storage', [
      sub('52102', 'Warehousing non-refrigerated', S),
    ]),
    cls('5229', 'Other transportation support activities', [
      sub('52293', 'Activities of movers and packers', S),
    ]),
  ]),
  div('55', 'Accommodation', [
    cls('5510', 'Short term accommodation activities', [
      sub('55101', 'Hotels and Motels, inns, resorts providing short term lodging', S),
    ]),
  ]),
  div('56', 'Food and beverage service activities', [
    cls('5610', 'Restaurants and mobile food service activities', [
      sub('56101', 'Restaurants without bars', S),
      sub('56102', 'Cafeterias, fast-food restaurants and other food preparation', S),
    ]),
    cls('5621', 'Event catering', [
      sub('56210', 'Event catering', S),
    ]),
  ]),
  div('58', 'Publishing activities', [
    cls('5820', 'Software publishing', [
      sub('58202', 'Publishing of business and other applications', S),
    ]),
  ]),
  div('59', 'Motion picture, video and television programme production', [
    cls('5911', 'Motion picture, video and television programme production activities', [
      sub('59112', 'Video production', S),
    ]),
  ]),
  div('62', 'Computer programming, consultancy and related activities', [
    cls('6201', 'Computer programming activities', [
      sub('62011', 'Writing, modifying, testing of computer program to meet client needs', S),
      sub('62012', 'Web-page designing', S),
      sub('62013', 'Providing software support and maintenance to the clients', S),
    ]),
    cls('6202', 'Computer consultancy and computer facilities management activities', [
      sub('62020', 'Computer consultancy and computer facilities management activities', S),
    ]),
    cls('6209', 'Other information technology and computer service activities', [
      sub('62099', 'Other information technology and computer service activities n.e.c.', S),
    ]),
  ]),
  div('63', 'Information service activities', [
    cls('6311', 'Data processing, hosting and related activities', [
      sub('63111', 'Data processing activities including report writing', S),
      sub('63114', 'Providing data entry services', S),
    ]),
  ]),
  div('69', 'Legal and accounting activities', [
    cls('6910', 'Legal activities', [
      sub('69100', 'Legal activities', S),
    ]),
    cls('6920', 'Accounting, bookkeeping and auditing activities; tax consultancy', [
      sub('69201', 'Accounting, bookkeeping and auditing activities', S),
      sub('69202', 'Tax consultancy', S),
    ]),
  ]),
  div('70', 'Activities of head offices; management consultancy activities', [
    cls('7020', 'Management consultancy activities', [
      sub('70200', 'Management consultancy activities', S),
    ]),
  ]),
  div('71', 'Architecture and engineering activities; technical testing and analysis', [
    cls('7110', 'Architectural and engineering activities and related technical consultancy', [
      sub('71100', 'Architectural and engineering activities and related technical consultancy', S),
    ]),
  ]),
  div('73', 'Advertising and market research', [
    cls('7310', 'Advertising', [
      sub('73100', 'Advertising', S),
    ]),
  ]),
  div('74', 'Other professional, scientific and technical activities', [
    cls('7410', 'Specialized design activities', [
      sub('74103', 'Services of graphic designers', S),
    ]),
    cls('7420', 'Photographic activities', [
      sub('74201', 'Commercial and consumer photograph production', S),
    ]),
  ]),
  div('77', 'Rental and leasing activities', [
    cls('7710', 'Renting and leasing of motor vehicles', [
      sub('77100', 'Renting and leasing of motor vehicles', S),
    ]),
  ]),
  div('78', 'Employment activities', [
    cls('7810', 'Activities of employment placement agencies', [
      sub('78100', 'Activities of employment placement agencies', S),
    ]),
  ]),
  div('79', 'Travel agency, tour operator and other reservation service activities', [
    cls('7911', 'Travel agency activities', [
      sub('79110', 'Travel agency activities', S),
    ]),
  ]),
  div('80', 'Security and investigation activities', [
    cls('8010', 'Private security activities', [
      sub('80100', 'Private security activities', S),
    ]),
  ]),
  div('81', 'Services to buildings and landscape activities', [
    cls('8121', 'General cleaning of buildings', [
      sub('81210', 'General cleaning of buildings', S),
    ]),
  ]),
  div('82', 'Office administrative, office support and other business support activities', [
    cls('8219', 'Photocopying, document preparation and other specialized office support', [
      sub('82191', 'Photocopying, duplicating and blueprinting services', S),
      sub('82192', 'Document preparation, typing, word processing and desktop publishing', S),
    ]),
    cls('8220', 'Activities of call centres', [
      sub('82200', 'Activities of call centres', S),
    ]),
  ]),
  div('85', 'Education', [
    cls('8522', 'Technical and vocational secondary education', [
      sub('85221', 'Technical and vocational education below the level of higher education', S),
    ]),
    cls('8549', 'Other education n.e.c.', [
      sub('85491', 'Academic tutoring services', S),
    ]),
  ]),
  div('86', 'Human health activities', [
    cls('8620', 'Medical and dental practice activities', [
      sub('86201', 'Medical practice activities', S),
    ]),
    cls('8690', 'Other human health activities', [
      sub('86905', 'Activities of independent diagnostic/pathological laboratories', S),
    ]),
  ]),
  div('95', 'Repair of computers and personal and household goods', [
    cls('9511', 'Repair of computers and peripheral equipment', [
      sub('95111', 'Repair and maintenance of computer and peripheral equipment', S),
    ]),
    cls('9512', 'Repair of communication equipment', [
      sub('95120', 'Repair of communication equipment (mobile phones etc.)', S),
    ]),
    cls('9522', 'Repair of household appliances and home and garden equipment', [
      sub('95221', 'Repair and servicing of household appliances', S),
    ]),
  ]),
  div('96', 'Other personal service activities', [
    cls('9601', 'Washing and (dry-) cleaning of textile and fur products', [
      sub('96010', 'Washing and (dry-) cleaning of textile and fur products', S),
    ]),
    cls('9602', 'Hairdressing and other beauty treatment', [
      sub('96020', 'Hairdressing and other beauty treatment', S),
    ]),
  ]),

  // =============================== TRADING ===============================
  div('46', 'Wholesale trade, except of motor vehicles and motorcycles', [
    cls('4630', 'Wholesale of food, beverages and tobacco', [
      sub('46301', 'Wholesale of fruits & vegetables', T),
      sub('46309', 'Wholesale of other basic/manufactured food stuffs n.e.c.', T),
    ]),
    cls('4641', 'Wholesale of textiles, clothing and footwear', [
      sub('46411', 'Wholesale of textiles, fabrics, yarn, household linen, clothing', T),
    ]),
    cls('4649', 'Wholesale of other household goods', [
      sub('46496', 'Wholesale of paper and other stationery items; books, magazines', T),
      sub('46497', 'Wholesale of pharmaceutical and medical goods', T),
    ]),
    cls('4651', 'Wholesale of computers, computer peripheral equipment and software', [
      sub('46511', 'Wholesale of computers and computer peripheral equipment', T),
    ]),
    cls('4652', 'Wholesale of electronic and telecommunications equipment and parts', [
      sub('46524', 'Wholesale of telephone, mobile phone and communications equipment', T),
    ]),
    cls('4659', 'Wholesale of other machinery and equipment', [
      sub('46593', 'Wholesale of electrical machinery, equipment and supplies, n.e.c.', T),
    ]),
    cls('4663', 'Wholesale of construction materials, hardware, plumbing and heating equipment', [
      sub('46632', 'Wholesale of construction materials (sand, gravel etc.)', T),
      sub('46633', 'Wholesale of hardware and sanitary fittings and fixtures and flat glass', T),
    ]),
    cls('4690', 'Non-specialized wholesale trade', [
      sub('46901', 'Wholesale trade via e-commerce excluding commission agents', T),
      sub('46909', 'Other non-specialised wholesale trade n.e.c.', T),
    ]),
  ]),
  div('47', 'Retail trade, except of motor vehicles and motorcycles', [
    cls('4711', 'Retail sale in non-specialized stores with food, beverages or tobacco predominating', [
      sub('47110', 'Retail sale in non-specialized stores (kirana / general store)', T),
    ]),
    cls('4719', 'Other retail sale in non-specialized stores', [
      sub('47190', 'Other retail sale in non-specialized stores (department stores)', T),
    ]),
    cls('4721', 'Retail sale of food in specialized stores', [
      sub('47211', 'Retail sale of cereals and pulses, tea, coffee, spices and flour', T),
    ]),
    cls('4741', 'Retail sale of computers, peripheral units, software and telecom equipment', [
      sub('47411', 'Retail sale of computers and computer peripherals', T),
      sub('47414', 'Retail sale of telecommunication equipment', T),
    ]),
    cls('4752', 'Retail sale of hardware, paints and glass in specialized stores', [
      sub('47522', 'Retail sale of hardware including paints, varnishes and lacquers', T),
    ]),
    cls('4759', 'Retail sale of electrical household appliances, furniture, lighting', [
      sub('47594', 'Retail sale of refrigerators, washing machines and electrical household goods', T),
    ]),
    cls('4771', 'Retail sale of clothing, footwear and leather articles', [
      sub('47711', 'Retail sale of readymade garments, hosiery goods and clothing', T),
      sub('47713', 'Retail sale of footwear', T),
    ]),
    cls('4772', 'Retail sale of pharmaceutical and medical goods, cosmetic and toilet articles', [
      sub('47721', 'Retail sale of pharmaceuticals, medical and orthopaedic goods', T),
    ]),
    cls('4773', 'Other retail sale of new goods in specialized stores', [
      sub('47733', 'Retail sale of jewellery and imitation jewellery', T),
    ]),
    cls('4791', 'Retail sale via mail order houses or via Internet', [
      sub('47912', 'Retail sale via e-commerce', T),
    ]),
  ]),
];

/** Flat index of every curated 5-digit sub-class, for search and lookups. */
export const NIC_INDEX: NicIndexEntry[] = NIC_TREE.flatMap((d) =>
  d.classes.flatMap((c) =>
    c.subclasses.map((s) => ({
      nic2: d.nic2,
      nic4: c.nic4,
      nic5: s.nic5,
      title: s.title,
      divisionTitle: d.title,
      classTitle: c.title,
      type: s.type,
    })),
  ),
);

/** Divisions that contain at least one sub-class of the given activity type. */
export function divisionsForType(type: NicActivityType): NicDivision[] {
  return NIC_TREE.filter((d) => d.classes.some((c) => c.subclasses.some((s) => s.type === type)));
}

/** Classes of a division that contain at least one sub-class of the given type. */
export function classesFor(nic2: string, type: NicActivityType): NicClass[] {
  const d = NIC_TREE.find((x) => x.nic2 === nic2);
  if (!d) return [];
  return d.classes.filter((c) => c.subclasses.some((s) => s.type === type));
}

/** Sub-classes of a class filtered by type. */
export function subclassesFor(nic2: string, nic4: string, type: NicActivityType): NicSubclass[] {
  return classesFor(nic2, type)
    .filter((c) => c.nic4 === nic4)
    .flatMap((c) => c.subclasses.filter((s) => s.type === type));
}

/** Case-insensitive search by code prefix or title words. */
export function searchNic(query: string, type?: NicActivityType, limit = 12): NicIndexEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const words = q.split(/\s+/).filter(Boolean);
  return NIC_INDEX.filter((e) => {
    if (type && e.type !== type) return false;
    if (/^\d+$/.test(q)) return e.nic5.startsWith(q);
    const hay = `${e.nic5} ${e.title} ${e.classTitle}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  }).slice(0, limit);
}

/** Exact lookup of a curated 5-digit code (undefined if not in the curated subset). */
export function findNic(nic5: string): NicIndexEntry | undefined {
  return NIC_INDEX.find((e) => e.nic5 === nic5.trim());
}
