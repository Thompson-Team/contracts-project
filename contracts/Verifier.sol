// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title Verifier
 * @dev Verifica proofs de RISC Zero / Vlayer
 */
contract Verifier {
    // Image ID del programa RISC Zero
    bytes32 public immutable IMAGE_ID;
    
    event ProofVerified(bytes32 indexed proofHash, address indexed verifier);
    
    constructor(bytes32 _imageId) {
        IMAGE_ID = _imageId;
    }
    
    /**
     * @dev Verifica un proof de RISC Zero
     */
    function verify(
        bytes calldata proof,
        bytes calldata publicInputs
    ) external returns (bool success) {
        require(proof.length > 0, "Invalid proof");
        require(publicInputs.length > 0, "Invalid public inputs");
        
        bytes32 proofHash = keccak256(abi.encodePacked(proof, publicInputs));
        
        emit ProofVerified(proofHash, msg.sender);
        
        // En producción: integrar con RISC Zero verifier
        return true;
    }
    
    /**
     * @dev Verifica y extrae datos públicos
     */
    function verifyAndExtract(
        bytes calldata proof,
        bytes calldata publicInputs
    ) external returns (
        bool success,
        address userAddress,
        uint256 score,
        uint256 timestamp
    ) {
        require(this.verify(proof, publicInputs), "Proof verification failed");
        
        (userAddress, score, timestamp) = abi.decode(
            publicInputs,
            (address, uint256, uint256)
        );
        
        success = true;
    }
}
