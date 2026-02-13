# CleanScan Protocol Expansion Plan
## First 50 Production Protocols

### Overview
This document outlines the expansion from the current 4 seed protocols (K001, K002, SAFE_001, STONE_001) to 50 production-ready protocols covering the most common cleaning scenarios across all lifestyle modes.

---

## Category Breakdown

### 🏠 KITCHEN (12 Protocols)

**Countertops (4)**
- `K001` - Kitchen Counter - General Cleaning (Laminate) ✅ COMPLETE
- `K002` - Kitchen Counter - Stubborn Grease (Laminate) ✅ COMPLETE
- `K003` - Kitchen Counter - Daily Maintenance (Granite)
- `K004` - Kitchen Counter - Wine/Juice Stains (Marble)

**Appliances (4)**
- `K101` - Stainless Steel - Fingerprints & Smudges
- `K102` - Refrigerator Interior - Spills & Odors
- `K103` - Oven - Baked-on Grease
- `K104` - Microwave - Food Splatters

**Sinks & Fixtures (4)**
- `K201` - Stainless Sink - Hard Water Stains
- `K202` - Porcelain Sink - Rust Stains
- `K203` - Chrome Faucets - Water Spots
- `K204` - Garbage Disposal - Odor Removal

---

### 🛁 BATHROOM (10 Protocols)

**Toilets (2)**
- `B001` - Toilet Bowl - General Cleaning
- `B002` - Toilet - Hard Water Ring Removal

**Showers & Tubs (4)**
- `B101` - Shower Glass - Soap Scum & Hard Water
- `B102` - Tile Grout - Mold & Mildew
- `B103` - Bathtub - General Cleaning (Acrylic)
- `B104` - Shower Head - Mineral Buildup

**Sinks & Mirrors (4)**
- `B201` - Bathroom Sink - Toothpaste & Soap Residue
- `B202` - Bathroom Mirror - Streaks & Spots
- `B203` - Chrome Fixtures - Water Spots
- `B204` - Bathroom Floor - Tile & Grout

---

### 🪑 FURNITURE (8 Protocols)

**Upholstery (4)**
- `F001` - Fabric Sofa - General Stains
- `F002` - Leather Sofa - Conditioning & Cleaning
- `F003` - Microfiber Couch - Water Rings
- `F004` - Velvet Upholstery - Crush Marks

**Wood (4)**
- `F101` - Wood Table - Water Rings
- `F102` - Wood Furniture - Dust & Polish
- `F103` - Hardwood Floor - Scuff Marks
- `F104` - Laminate Floor - Daily Maintenance

---

### 🍽️ RESTAURANT (6 Protocols)

**Commercial Kitchen (3)**
- `R001` - Commercial Grill - Carbon Buildup
- `R002` - Stainless Work Surface - Sanitation
- `R003` - Commercial Fryer - Grease Removal

**Dining Area (3)**
- `R101` - Restaurant Table - Food Spills
- `R102` - Vinyl Booth - Deep Cleaning
- `R103` - Restaurant Floor - High-Traffic Areas

---

### 🏨 HOTEL (5 Protocols)

**Guest Rooms (3)**
- `H001` - Hotel Carpet - Guest Room Spot Treatment
- `H002` - Hotel Bathroom - Fast Turnover Protocol
- `H003` - Hotel Bedding - Stain Removal

**Common Areas (2)**
- `H101` - Lobby Floor - Marble/Granite Maintenance
- `H102` - Elevator Interior - Stainless & Glass

---

### 🩺 MEDICAL (4 Protocols)

**Clinical Surfaces (4)**
- `M001` - Exam Table - Medical-Grade Disinfection
- `M002` - Waiting Room Chair - Sanitization
- `M003` - Medical Floor - Spill Protocol
- `M004` - Medical Equipment - Surface Disinfection

---

### 🚗 VEHICLE (5 Protocols)

**Interior (3)**
- `V001` - Car Upholstery - Stain Removal
- `V002` - Dashboard - Dust & UV Protection
- `V003` - Car Carpet - Deep Cleaning

**Exterior (2)**
- `V101` - Car Paint - Scratch Removal (Minor)
- `V102` - Windshield - Bug & Tar Removal

---

### ⚠️ UNIVERSAL SAFETY (2 Protocols)

**Fallback Protocols**
- `SAFE_001` - Universal Safe Fallback ✅ COMPLETE
- `STONE_001` - Stone-Safe Protocol ✅ COMPLETE

---

## Protocol Development Checklist

For each new protocol, ensure:

### ✅ Required Fields
- [ ] `protocol_id` - Unique identifier (e.g., "K003")
- [ ] `version` - Semantic version (e.g., "1.0.0")
- [ ] `title` - Descriptive name
- [ ] `item_type` - Object category
- [ ] `material` - Surface material
- [ ] `mess_type` - Type of contamination
- [ ] `severity_range_supported` - [min, max] severity (1-5)
- [ ] `household_safe` - Boolean
- [ ] `pro_required` - Boolean (for dangerous protocols)

### ✅ Safety Data
- [ ] `risk.damage_risk` - low/medium/high
- [ ] `risk.chemical_risk` - low/medium/high
- [ ] `risk.spot_test_required` - Boolean
- [ ] `avoid.avoid_chemicals` - List of incompatible chemicals
- [ ] `avoid.avoid_methods` - List of unsafe methods

### ✅ Supplies & Instructions
- [ ] `supplies.required` - Essential items
- [ ] `supplies.optional` - Nice-to-have items
- [ ] `supplies.substitutions` - Alternative products
- [ ] `steps` - Array of step objects with `step_number`, `instruction`, `dwell_time_seconds`, `caution_note`

### ✅ Escalation & Fallback
- [ ] `escalation.retry_limit` - Max attempts before escalation
- [ ] `escalation.escalation_protocol_reference` - Next-level protocol ID
- [ ] `confidence_handling.confidence_threshold` - Min confidence (0.0-1.0)
- [ ] `confidence_handling.safe_fallback_protocol_reference` - Safety net protocol

### ✅ Testing Requirements
- [ ] Real-world photo tested
- [ ] AI detection returns correct protocol_id
- [ ] SafetyValidator passes without blocks
- [ ] GuidedMode executes all steps successfully
- [ ] Escalation chain tested (if applicable)

---

## Rollout Timeline

### Phase 1 (Week 1-2): Kitchen Expansion
- Complete K003, K004 (countertops)
- Complete K101-K104 (appliances)
- Complete K201-K204 (sinks/fixtures)
- **Total: 10 protocols (14 cumulative)**

### Phase 2 (Week 3-4): Bathroom Suite
- Complete B001-B002 (toilets)
- Complete B101-B104 (showers/tubs)
- Complete B201-B204 (sinks/mirrors)
- **Total: 10 protocols (24 cumulative)**

### Phase 3 (Week 5-6): Furniture & Flooring
- Complete F001-F004 (upholstery)
- Complete F101-F104 (wood)
- **Total: 8 protocols (32 cumulative)**

### Phase 4 (Week 7-8): Commercial (Restaurant + Hotel)
- Complete R001-R003, R101-R103 (restaurant)
- Complete H001-H003, H101-H102 (hotel)
- **Total: 11 protocols (43 cumulative)**

### Phase 5 (Week 9-10): Medical & Vehicle
- Complete M001-M004 (medical)
- Complete V001-V003, V101-V102 (vehicle)
- **Total: 9 protocols (52 cumulative)**

---

## Success Metrics

### Coverage Goals
- ✅ 80% of common household cleaning scenarios
- ✅ 60% of commercial kitchen scenarios
- ✅ 50% of hotel cleaning scenarios
- ✅ 40% of vehicle cleaning scenarios

### Quality Metrics
- AI detection accuracy: >85% correct protocol selection
- Safety validator block rate: <5% false positives
- User completion rate: >70% protocols completed via GuidedMode
- Escalation trigger rate: <15% of total protocol executions

### User Satisfaction
- Post-cleaning rating: >4.2/5.0 average
- Protocol clarity: >90% users understand all steps
- Safety confidence: >95% users feel safe following protocols

---

## Notes

1. **Protocol Versioning**: All protocols use semantic versioning (major.minor.patch)
2. **Safety First**: Every protocol must pass SafetyValidator without requiring user override
3. **Real-World Testing**: Each protocol must be tested with minimum 3 real photos before production release
4. **Community Feedback**: Monitor Community posts for new protocol requests and edge cases
5. **Continuous Updates**: Protocols updated quarterly based on user feedback and new cleaning science research
