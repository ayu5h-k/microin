import SSAEngine from './ssaEngine';

async function runTests() {
    console.log("--- SSA Engine Validation ---");

    const cases = [
        { 
            name: "Exact Match", 
            s: ["React", "TypeScript", "Node.js"], 
            t: ["React", "TypeScript", "Node.js"] 
        },
        { 
            name: "Close Match (Frameworks)", 
            s: ["Vue.js", "JavaScript"], 
            t: ["React", "Web Development"] 
        },
        { 
            name: "Close Match (Databases)", 
            s: ["PostgreSQL"], 
            t: ["MySQL", "SQL"] 
        },
        { 
            name: "No Match", 
            s: ["Painting", "Cooking"], 
            t: ["Solidity", "Blockchain"] 
        }
    ];

    for (const test of cases) {
        const result = await SSAEngine.calculateMatch(test.s, test.t);
        console.log(`Case: ${test.name} => Result: ${result}%`);
    }
}

runTests();