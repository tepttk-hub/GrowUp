use std::collections::HashMap;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum EraType {
    StoneAge,
    MiddleAges,
    IndustrialAge,
    WorldWar1,
    WorldWar2,
    ModernAge,
}

#[derive(Debug, Clone)]
pub struct LifeStats {
    pub health: u8,
    pub intelligence: u8,
    pub happiness: u8,
    pub appearance: u8,
    pub energy: u8,
    pub reputation: u8,
    pub discipline: u8,
    pub luck: u8,
}

impl Default for LifeStats {
    fn default() -> Self {
        Self {
            health: 100,
            intelligence: 50,
            happiness: 80,
            appearance: 60,
            energy: 100,
            reputation: 50,
            discipline: 50,
            luck: 50,
        }
    }
}

#[derive(Debug, Clone)]
pub struct NPC {
    pub id: u64,
    pub name: String,
    pub age_days: u32,
    pub is_alive: bool,
    pub stats: LifeStats,
    pub job: String,
}

pub struct WorldState {
    pub current_era: EraType,
    pub year: i32,
    pub day: u32,
}

pub struct TimeEngine {
    pub world: WorldState,
    pub npcs: HashMap<u64, NPC>,
    pub player_id: u64,
}

impl TimeEngine {
    pub fn new(player_name: &str, era: EraType) -> Self {
        let player = NPC {
            id: 1,
            name: player_name.to_string(),
            age_days: 0,
            is_alive: true,
            stats: LifeStats::default(),
            job: "Nenhum".to_string(),
        };

        let mut npcs = HashMap::new();
        npcs.insert(player.id, player);

        Self {
            world: WorldState {
                current_era: era,
                year: match era {
                    EraType::StoneAge => -10000,
                    EraType::MiddleAges => 1347,
                    EraType::IndustrialAge => 1850,
                    EraType::WorldWar1 => 1914,
                    EraType::WorldWar2 => 1939,
                    EraType::ModernAge => 2026,
                },
                day: 1,
            },
            npcs,
            player_id: 1,
        }
    }

    pub fn advance_days(&mut self, days: u32) {
        self.world.day += days;
        if self.world.day >= 365 {
            let years_passed = self.world.day / 365;
            self.world.year += years_passed as i32;
            self.world.day %= 365;
        }

        for npc in self.npcs.values_mut() {
            if npc.is_alive {
                npc.age_days += days;
            }
        }
    }
}
