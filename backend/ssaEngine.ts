import { pipeline } from '@xenova/transformers';

class SSAEngine {
    private static instance: any = null;

    // Manual implementation of the Cosine Similarity math
    // This allows you to explain the math in your paper clearly
    private static cosineSimilarity(v1: Float32Array | number[], v2: Float32Array | number[]): number {
        let dotProduct = 0;
        let mA = 0;
        let mB = 0;
        
        for (let i = 0; i < v1.length; i++) {
            dotProduct += v1[i] * v2[i];
            mA += v1[i] * v1[i];
            mB += v2[i] * v2[i];
        }
        
        const magnitude = Math.sqrt(mA) * Math.sqrt(mB);
        if (magnitude === 0) return 0;
        return dotProduct / magnitude;
    }

    static async getModel() {
        if (!this.instance) {
            // Loading the light-weight but powerful MiniLM model
            this.instance = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
        }
        return this.instance;
    }

    static async calculateMatch(studentSkills: string[], taskSkills: string[]): Promise<number> {
        try {
            const extractor = await this.getModel();

            const studentText = `Skills: ${studentSkills.join(', ')}`;
            const taskText = `Requirements: ${taskSkills.join(', ')}`;

            // 1. Generate Vectors
            const outputStudent = await extractor(studentText, { pooling: 'mean', normalize: true });
            const outputTask = await extractor(taskText, { pooling: 'mean', normalize: true });

            // 2. Calculate Similarity using our manual function
            const rawSimilarity = this.cosineSimilarity(outputStudent.data, outputTask.data);

            // 3. Normalize Score for Recruitment Logic
            // (MiniLM similarity for text usually stays between 0.3 and 0.9)
            // We map 0.4 -> 0% and 0.85 -> 100% to make it feel "real" to a user
            let score = (rawSimilarity - 0.40) / (0.85 - 0.40);
            
            const finalPercent = Math.max(0, Math.min(100, Math.round(score * 100)));
            
            return finalPercent;
        } catch (error) {
            console.error("SSA Engine Math Error:", error);
            return 0;
        }
    }
}

export default SSAEngine;