import { useState, useRef, useEffect, useCallback } from 'react';

// Operations logic
const applyOp = (op: string, a: number[], b: number[]): { a: number[], b: number[] } => {
    const newA = [...a];
    const newB = [...b];

    switch (op) {
        case 'sa':
            if (newA.length >= 2) [newA[0], newA[1]] = [newA[1], newA[0]];
            break;
        case 'sb':
            if (newB.length >= 2) [newB[0], newB[1]] = [newB[1], newB[0]];
            break;
        case 'ss':
            if (newA.length >= 2) [newA[0], newA[1]] = [newA[1], newA[0]];
            if (newB.length >= 2) [newB[0], newB[1]] = [newB[1], newB[0]];
            break;
        case 'pa':
            if (newB.length > 0) newA.unshift(newB.shift()!);
            break;
        case 'pb':
            if (newA.length > 0) newB.unshift(newA.shift()!);
            break;
        case 'ra':
            if (newA.length > 1) newA.push(newA.shift()!);
            break;
        case 'rb':
            if (newB.length > 1) newB.push(newB.shift()!);
            break;
        case 'rr':
            if (newA.length > 1) newA.push(newA.shift()!);
            if (newB.length > 1) newB.push(newB.shift()!);
            break;
        case 'rra':
            if (newA.length > 1) newA.unshift(newA.pop()!);
            break;
        case 'rrb':
            if (newB.length > 1) newB.unshift(newB.pop()!);
            break;
        case 'rrr':
            if (newA.length > 1) newA.unshift(newA.pop()!);
            if (newB.length > 1) newB.unshift(newB.pop()!);
            break;
    }
    return { a: newA, b: newB };
};

export const usePushSwap = () => {
    const [initialStack, setInitialStack] = useState<number[]>([]);
    const [stackA, setStackA] = useState<number[]>([]);
    const [stackB, setStackB] = useState<number[]>([]);
    const [moves, setMoves] = useState<string[]>([]);
    const [currentStep, setCurrentStep] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [speed, setSpeed] = useState(1);

    // Using refs for animation loop
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const stepRef = useRef(0);
    const stacksRef = useRef<{ a: number[], b: number[] }>({ a: [], b: [] });

    // Reset to initial state
    const reset = useCallback(() => {
        setStackA([...initialStack]);
        setStackB([]);
        setCurrentStep(0);
        stepRef.current = 0;
        stacksRef.current = { a: [...initialStack], b: [] };
        setIsPlaying(false);
        if (timerRef.current) clearInterval(timerRef.current);
    }, [initialStack]);

    // Initialize logic
    const initialize = (numbers: number[], movesList: string[]) => {
        setInitialStack(numbers);
        setStackA([...numbers]);
        setStackB([]);
        setMoves(movesList);
        stacksRef.current = { a: [...numbers], b: [] };
        setCurrentStep(0);
        stepRef.current = 0;
    };

    // Calculate state at a specific step (expensive for large steps, but reliable)
    // Optimized: Only calculate from current state if moving forward 1 step
    const stepForward = useCallback(() => {
        if (stepRef.current >= moves.length) {
            setIsPlaying(false);
            if (timerRef.current) clearInterval(timerRef.current);
            return;
        }

        const move = moves[stepRef.current];
        const res = applyOp(move, stacksRef.current.a, stacksRef.current.b);

        stacksRef.current = res;
        stepRef.current += 1;

        // Batch updates to React state
        setStackA(res.a);
        setStackB(res.b);
        setCurrentStep(stepRef.current);
    }, [moves]);

    // Go back logic - unfortunately needs recalculation from start or maintaining history
    // For simplicity, we can maintain history snapshot every N steps, but for now let's just recompute
    // Recomputing is O(N*step), ok for N=500.
    const stepBack = useCallback(() => {
        if (stepRef.current <= 0) return;

        const targetStep = stepRef.current - 1;
        let a = [...initialStack];
        let b: number[] = [];

        for (let i = 0; i < targetStep; i++) {
            const res = applyOp(moves[i], a, b);
            a = res.a;
            b = res.b;
        }

        stacksRef.current = { a, b };
        stepRef.current = targetStep;
        setStackA(a);
        setStackB(b);
        setCurrentStep(targetStep);
    }, [initialStack, moves]);

    // Play loop
    useEffect(() => {
        if (isPlaying) {
            timerRef.current = setInterval(() => {
                stepForward();
            }, 1000 / speed); // Speed factor
        } else {
            if (timerRef.current) clearInterval(timerRef.current);
        }
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [isPlaying, speed, stepForward]);

    return {
        stackA,
        stackB,
        moves,
        currentStep,
        isPlaying,
        setIsPlaying,
        speed,
        setSpeed,
        initialize,
        reset,
        stepForward,
        stepBack
    };
};
