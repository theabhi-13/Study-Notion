#!/bin/bash
# Fix for Node 25 compatibility issue with buffer-equal-constant-time
if [ -f "backend/node_modules/buffer-equal-constant-time/index.js" ]; then
    sed -i '' "s/var origSlowBufEqual = SlowBuffer.prototype.equal;/var origSlowBufEqual = SlowBuffer ? SlowBuffer.prototype.equal : require('buffer').Buffer.prototype.equal;/" backend/node_modules/buffer-equal-constant-time/index.js
    echo "Fixed buffer-equal-constant-time for Node 25"
else
    echo "Module buffer-equal-constant-time not found."
fi
